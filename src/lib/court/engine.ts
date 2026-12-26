import { colourGuess, distance, submitSample, type Player, type SampleRound } from "./sample";
import { collections, levels } from "./word-list";

export const modes = [
  "Royal Rotation",
  "Seize the Crown",
  "The Royal Oracle",
  "Rival Houses",
] as const;
/** How long a match can be: turns each with the crown in Royal Rotation, otherwise rounds. */
export const roundChoices = (mode: string) =>
  Array.from({ length: mode === "Royal Rotation" ? 3 : 12 }, (_, index) => index + 1);
export const defaultRounds = (mode: string) => (mode === "Royal Rotation" ? 1 : 2);
export const houses = ["Jade", "Ruby", "Sapphire", "Amber", "Amethyst"];
/** The fewest people who can start a court. */
export const minPlayers = 2;
export const maxPointsPerSecond = 3;
export const decrees = {
  category: {
    name: "In Plain Sight",
    effect: "Reveal the word's category.",
    seconds: 20,
    reward: 25,
    rate: 2,
  },
  early: {
    name: "Early Bird",
    effect: "Reveal the length in the first 10 seconds, then survive 20 seconds.",
    seconds: 20,
    reward: 25,
    rate: 2,
  },
  definition: {
    name: "Open Book",
    effect: "Share the word's definition without showing its spelling.",
    seconds: 10,
    reward: 40,
    rate: 2,
  },
  random: {
    name: "Take a Chance",
    effect:
      "Uncover one random hidden letter and its position. Never the last letter while length is hidden.",
    seconds: 15,
    reward: 25,
    rate: 2,
  },
  length: {
    name: "Size Matters",
    effect: "Show the word length before the automatic reveal.",
    seconds: 15,
    reward: 15,
    rate: 2,
  },
  vowels: {
    name: "Vowel Play",
    effect: "Show the number of vowels (A, E, I, O, U), including repeats.",
    seconds: 15,
    reward: 20,
    rate: 2,
  },
  last: {
    name: "The Last Word",
    effect:
      "Show the final letter once the length is known. At least two letters must still be hidden.",
    seconds: 10,
    reward: 25,
    rate: 4,
  },
  next: {
    name: "Helping Hand",
    effect: "Reveal the next letter of the starting sequence.",
    seconds: 10,
    reward: 15,
    rate: 2,
  },
  double: {
    name: "Double Dare",
    effect: "Reveal the next two letters of the starting sequence.",
    seconds: 10,
    reward: 35,
    rate: 2,
  },
  both: {
    name: "Full Disclosure",
    effect: "Show both word length and vowel count while both are hidden.",
    seconds: 15,
    reward: 30,
    rate: 4,
  },
};
export type Card = keyof typeof decrees;
/** Optional help for guessers, each switched on by the host. */
export const assists = [
  "colourClues",
  "tracker",
  "anyWord",
  "rescue",
  "category",
  "nudge",
] as const;
export type Assist = (typeof assists)[number];
export type Assists = { [Name in Assist]?: boolean | undefined };
export const needsColourClues = (name: Assist) => name === "tracker" || name === "anyWord";
/** Whether an option is on, along with anything it depends on. */
export const helps = (chosen: Assists | undefined, name: Assist) =>
  !!chosen?.[name] && (!needsColourClues(name) || !!chosen.colourClues);
/** Seconds without a new letter before one is turned over for free. */
export const rescueAfter = 25;
export type Settings = {
  mode: string;
  /** One of the round choices for the mode. */
  rounds: number;
  bypass: boolean;
  /** Let the difficulty follow how each round goes, where the game picks the words. */
  adaptive: boolean;
  assists: Assists;
  house: string;
  teammates: string[];
  level: number;
};
export type Entry = {
  id: string;
  text: string;
  kind: "chat" | "guess" | "system";
  points: number;
  side: number;
  /** Letters a guess uncovered. */
  found?: number;
  /** With colour clues, how each letter of a guess fared. */
  marks?: string;
};
type Award = {
  letters: number;
  completion: number;
  survival: number;
  bonus: number;
  solvedAt: number | null;
  guesses: number;
  discovered: number;
  /** Whether the latest guess was a letter away. Only that player is told. */
  near?: boolean;
};
const emptyAward = (): Award => ({
  letters: 0,
  completion: 0,
  survival: 0,
  bonus: 0,
  solvedAt: null,
  guesses: 0,
  discovered: 0,
});
/** Extra points per level above Familiar, in percent, for words the game chose itself. */
export const levelBonus = 10;
const levelOf = new Map(
  collections.flatMap((list, level) => list.map(({ word }) => [word, level] as const)),
);
export function createRound(
  secret: string,
  monarch: string,
  roster: Player[],
  teammates: string[] | false = false,
  prophecy = "",
  cards: Card[] = [],
  clues: Partial<Record<"category" | "definition", string>> = {},
  assists: Assists = {},
) {
  const board = (): SampleRound => ({
    secret,
    prefix: secret[0]!,
    lengthKnown: false,
    frozen: false,
    pendingPoints: 0,
    ...(assists.colourClues && { placed: [], fresh: [0] }),
  });
  // Monarchs know the word and may type their own, so only the game's choices earn extra.
  const level = monarch ? undefined : levelOf.get(secret);
  const extra = (level ?? 0) * levelBonus;
  return {
    secret,
    /** Percent added to letters and solves. Missing from rounds saved before it existed. */
    extra: extra as number | undefined,
    monarch,
    assists,
    teams: teammates !== false,
    teammates: teammates || [],
    prophecy,
    cards,
    clues,
    randomIndex: -1,
    roster,
    boards: [board(), board()],
    elapsed: 0,
    deadline: guessingSeconds,
    first: "",
    done: false,
    last: false,
    vowels: false,
    frozenScores: null as Player[] | null,
    awards: Object.fromEntries(roster.map((player) => [player.id, emptyAward()])),
    cooldown: {} as Record<string, number>,
    feed: (level === undefined
      ? []
      : [
          {
            id: "",
            kind: "system",
            points: 0,
            side: -1,
            text: `Difficulty: ${levels[level]}${extra ? ` · +${extra}% points` : ""}`,
          },
        ]) as Entry[],
    /** What this round calls each house in public announcements. */
    houseNames: ["Your house", "Rival house"],
    discoveries: [] as {
      prefix: string;
      time: number;
      by: string;
      side: number;
      credited: string[];
    }[],
    quarters: 0,
    rate: 4,
    active: null as { card: Card; end: number } | null,
    used: [] as Card[],
  };
}
export type Round = ReturnType<typeof createRound>;
/** How many letters a board has found for itself. */
export const lettersFound = ({ prefix, placed = [] }: SampleRound) =>
  prefix.length + placed.filter((index) => index >= prefix.length).length;
/** Lets the opening run on through letters already found further along. */
function extend(board: SampleRound, fresh: number[]) {
  if (!board.placed) return;
  board.fresh = fresh;
  while (board.placed.includes(board.prefix.length))
    board.prefix = board.secret.slice(0, board.prefix.length + 1);
}
/** Turns over the next hidden letters of the opening, without points. */
function turnOver(board: SampleRound, next: number[], now: number) {
  board.prefix = board.secret.slice(0, next.at(-1)! + 1);
  board.stirred = now;
  extend(board, next);
  return next;
}
/** Whether everyone looking at a board can see this letter. */
export const shows = (round: Round, board: SampleRound, index: number) =>
  index < board.prefix.length ||
  index === round.randomIndex ||
  !!board.placed?.includes(index) ||
  (round.last && index === round.secret.length - 1);
function hiddenPositions(round: Round, board = round.boards[0]!) {
  return [...[...round.secret].keys()].filter((index) => !shows(round, board, index));
}
/** What a house's guesses say about each letter: which still need a place, and which are out. */
export function letterNotes(round: Round, team: number) {
  if (!helps(round.assists, "tracker")) return null;
  const count = (letters: string[], letter: string) =>
    letters.filter((item) => item === letter).length;
  const known = new Map<string, number>();
  for (const { text, marks, side: from } of round.feed) {
    if (!marks || from !== team) continue;
    const inside = [...text].filter((_, index) => marks[index] !== "a");
    for (const letter of text)
      known.set(letter, Math.max(known.get(letter) ?? 0, count(inside, letter)));
  }
  const seen = [...round.secret].filter((_, index) => shows(round, round.boards[team]!, index));
  const letters = [...known.keys()].sort();
  return {
    misplaced: letters.filter((letter) => known.get(letter)! > count(seen, letter)),
    absent: letters.filter((letter) => !known.get(letter) && !seen.includes(letter)),
  };
}
/** The category everyone is shown from the start, if that is on and the word has one. */
export const openingCategory = (round: Round) =>
  helps(round.assists, "category") ? (round.clues.category?.replace("Category: ", "") ?? "") : "";
export const selectionSeconds = 30;
/** The longest a round of guessing can last. */
export const guessingSeconds = 120;
export function side(round: Round, id: string) {
  return round.teams && id !== "you" && !round.teammates.includes(id) ? 1 : 0;
}
export function total(award: Award) {
  return award.letters + award.completion + award.survival + award.bonus;
}
export function standings(round: Round) {
  return round.roster
    .map((player) => ({ ...player, points: player.points + total(round.awards[player.id]!) }))
    .sort((left, right) => right.points - left.points);
}
export function tick(round: Round, time: number) {
  if (round.done) return;
  const now = Math.min(round.deadline, Math.max(round.elapsed, time));
  const monarch = round.awards[round.monarch];
  if (!round.first) {
    if (monarch) {
      round.quarters += (now - round.elapsed) * round.rate;
      monarch.survival = Math.floor(round.quarters / 4);
      if (round.active && now >= round.active.end) {
        if (
          round.active.end >= round.deadline - 10 &&
          round.secret.length > 2 &&
          hiddenPositions(round).length > 1
        )
          round.last = true;
        const decree = decrees[round.active.card];
        monarch.bonus += decree.reward;
        announce(round, `${decree.name} fulfilled! +${decree.reward}`);
        round.active = null;
      }
    }
    if (now >= 45) for (const board of round.boards) board.lengthKnown = true;
    if (now >= round.deadline - 10 && round.secret.length > 2 && hiddenPositions(round).length > 1)
      round.last = true;
    if (helps(round.assists, "rescue"))
      round.boards.forEach((board, team) => {
        if (team && !round.teams) return;
        if (now - (board.stirred ?? 0) < rescueAfter || hiddenPositions(round, board).length < 2)
          return;
        const [index] = turnOver(board, hiddenPositions(round, board).slice(0, 1), now);
        round.feed.push({
          id: "",
          text: `Stuck? Here’s a letter: ${round.secret[index!]}`,
          kind: "system",
          points: 0,
          side: round.teams ? team : -1,
        });
      });
  }
  round.elapsed = now;
  if (now >= round.deadline) {
    round.done = true;
    if (monarch && round.first && round.prophecy === round.first) monarch.bonus += 15;
  }
}
function announce(round: Round, text: string) {
  round.feed.push({ id: "", text, kind: "system", points: 0, side: -1 });
}
export function canPlay(round: Round, card: Card): boolean {
  const board = round.boards[0]!;
  const remaining = hiddenPositions(round).length;
  if (
    round.first ||
    round.done ||
    round.active ||
    !round.monarch ||
    !round.cards.includes(card) ||
    round.used.includes(card) ||
    round.used.length >= 2 ||
    round.elapsed + decrees[card].seconds > round.deadline
  )
    return false;
  if (!remaining) return false;
  if (card === "category" || card === "definition") return !!round.clues[card];
  if (card === "early") return round.elapsed < 10 && !board.lengthKnown;
  if (card === "random") return remaining > 1;
  if (card === "length") return !board.lengthKnown;
  if (card === "both") return !board.lengthKnown && !round.vowels;
  if (card === "vowels") return !round.vowels;
  if (card === "last")
    return (
      !round.last &&
      round.randomIndex !== round.secret.length - 1 &&
      board.lengthKnown &&
      remaining > 1
    );
  return remaining > (card === "double" ? 2 : 1);
}
export function playCard(round: Round, card: Card) {
  if (!canPlay(round, card)) return;
  const board = round.boards[0]!;
  if (card === "length" || card === "both" || card === "early") board.lengthKnown = true;
  if (card === "category" || card === "definition") announce(round, round.clues[card]!);
  if (card === "random") {
    // The last letter would give away a length nobody knows yet.
    const positions = hiddenPositions(round).filter(
      (index) => board.lengthKnown || index < round.secret.length - 1,
    );
    round.randomIndex = positions[Math.floor(Math.random() * positions.length)]!;
    board.stirred = round.elapsed;
    announce(round, `Letter ${round.randomIndex + 1}: ${round.secret[round.randomIndex]}`);
  }
  if (card === "vowels" || card === "both") round.vowels = true;
  if (card === "last") round.last = true;
  if (card === "next" || card === "double") {
    turnOver(board, hiddenPositions(round).slice(0, card === "next" ? 1 : 2), round.elapsed);
  }
  const decree = decrees[card];
  round.rate = Math.min(maxPointsPerSecond * 4, round.rate + decree.rate);
  round.active = { card, end: round.elapsed + decree.seconds };
  round.used.push(card);
  announce(round, `Royal Decree: ${decree.name} · ${decree.seconds}s for +${decree.reward}`);
}
export type DraftEvidence = { text: string; time: number };
export function guess(
  round: Round,
  id: string,
  raw: string,
  valid: (word: string) => boolean,
  draft?: DraftEvidence,
) {
  const award = round.awards[id];
  if (!award || round.done || award.solvedAt !== null || id === round.monarch) return "Chat only.";
  if ((round.cooldown[id] ?? 0) > round.elapsed) return "Wait one second between guesses.";
  const team = side(round, id),
    board = round.boards[team]!;
  const text = raw.trim().toUpperCase();
  const result = submitSample(board, text, helps(round.assists, "anyWord"));
  if (result.error) return result.error;
  if (!result.solved && !valid(text)) return "Word not recognised.";
  round.cooldown[id] = round.elapsed + 1;
  award.guesses++;
  if (helps(round.assists, "nudge"))
    award.near = !result.solved && distance(text, round.secret) === 1;
  const eligible =
    draft && !round.first
      ? round.discoveries.filter(
          (item) =>
            item.by !== id &&
            item.side === team &&
            !item.credited.includes(id) &&
            item.time > draft.time &&
            round.elapsed - item.time <= 4 &&
            draft.text.startsWith(item.prefix) &&
            text.startsWith(item.prefix),
        )
      : [];
  for (const item of eligible) item.credited.push(id);
  const grace = eligible.length * 5;
  const endIndex = result.solved ? text.length : result.round.prefix.length;
  const discoveries = hiddenPositions(round, board).filter((index) =>
    round.assists?.colourClues ? text[index] === round.secret[index] : index < endIndex,
  );
  const worth = (points: number) => Math.round((points * (100 + (round.extra ?? 0))) / 100);
  const points = worth(discoveries.length * 10 + (discoveries.length >= 3 ? 10 : 0) + grace);
  if (result.solved) {
    const already =
      round.teams &&
      round.roster.some(
        (player) => side(round, player.id) === team && round.awards[player.id]!.solvedAt !== null,
      );
    award.solvedAt = round.elapsed;
    if (!round.first) {
      round.frozenScores = standings(round);
      round.first = id;
      round.active = null;
      // The last call is for the other guessers. With none, only the celebration needs time.
      const others = round.roster.some((player) => player.id !== id && player.id !== round.monarch);
      round.deadline = Math.min(round.deadline, round.elapsed + (others ? 10 : 3));
      for (const current of round.boards) current.frozen = true;
      award.discovered += discoveries.length;
      award.letters += points;
      award.completion = worth(100);
      const solver = round.teams
        ? round.houseNames[team]
        : round.roster.find((player) => player.id === id)!.name;
      announce(round, `${solver} solved first! Further guesses are private.`);
    } else if (!already) {
      const delay = round.elapsed - round.awards[round.first]!.solvedAt!;
      award.completion = worth(delay <= 3 ? 80 : delay <= 6 ? 60 : 40);
    }
  } else if (!round.first) {
    award.discovered += discoveries.length;
    award.letters += points;
    // Only an unbroken opening can be what a rival was midway through typing.
    for (const index of discoveries.filter((at) => round.secret.startsWith(text.slice(0, at + 1))))
      round.discoveries.push({
        prefix: text.slice(0, index + 1),
        time: round.elapsed,
        by: id,
        side: team,
        credited: [],
      });
    const next = result.round;
    if (next.placed) next.placed = [...next.placed, ...discoveries];
    extend(next, discoveries.length ? discoveries : (next.fresh ?? []));
    if (discoveries.length) next.stirred = round.elapsed;
    round.boards[team] = next;
    round.feed.push({
      id,
      text,
      kind: "guess",
      side: team,
      points,
      found: discoveries.length,
      ...(round.assists?.colourClues && { marks: colourGuess(text, round.secret) }),
    });
  }
  return "";
}
/** What each house earned this round: its players' points, whatever the size of the house. */
export function houseEarnings(round: Round) {
  return [0, 1].map((team) =>
    round.roster
      .filter((player) => side(round, player.id) === team)
      .reduce((points, player) => points + total(round.awards[player.id]!), 0),
  );
}
