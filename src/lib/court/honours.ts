import { guessingSeconds, type Round } from "./engine";

export type Stats = {
  guesses: number;
  discovered: number;
  solves: number;
  crown: number;
  fastest: number;
  /** Solves made after someone else got there first. */
  chases: number;
  prophecies: number;
  chats: number;
  /** The longest wrong guess. */
  longest: string;
  /** The secret this player set that held out longest, and for how many seconds. */
  riddle: string;
  held: number;
};
const blank: Stats = {
  guesses: 0,
  discovered: 0,
  solves: 0,
  crown: 0,
  fastest: 0,
  chases: 0,
  prophecies: 0,
  chats: 0,
  longest: "",
  riddle: "",
  held: 0,
};
export type Tally = {
  stats: Record<string, Stats>;
  /** How often two players made the same guess, keyed by both ids. */
  twins: Record<string, number>;
};
/** What each Royal Honour is given for, in the order they are shown at the end of a match. */
export const honourHelp = {
  Trailblazer: "Uncovered the most hidden letters for the court.",
  Wordsmith: "Solved the most secret words.",
  "Lightning Reflexes": "Made the fastest solve of the match.",
  "Crown Keeper": "Earned the most points while wearing the crown.",
  "Royal Riddler": "Set the secret word that held out the longest.",
  "True Prophet": "Correctly foresaw who would solve first the most times.",
  "Power Behind the Throne": "Uncovered the most letters without ever solving a word.",
  "Hot on Their Heels": "Solved the most words just after someone else got there first.",
  "Mind Twins": "Made the same guesses as each other most often.",
  Sesquipedalian: "Made the longest guess that wasn’t the answer.",
  "Court Jester": "Kept the banter going with the most messages.",
};
export type HonourTitle = keyof typeof honourHelp;
export type Honour = { title: HonourTitle; players: string[]; detail: string };

/** Guesses more than one person made in a round, with who made them. */
export function sharedGuesses(round: Round) {
  const by = new Map<string, Set<string>>();
  for (const { kind, text, id } of round.feed)
    if (kind === "guess") by.set(text, (by.get(text) ?? new Set()).add(id));
  return [...by]
    .filter(([, ids]) => ids.size > 1)
    .map(([text, ids]) => ({ text, players: [...ids] }));
}
/** Adds a finished round to the match's running totals. */
export function record(tally: Tally, round: Round) {
  // Matches saved by an older version are missing the newer counts.
  const statsOf = (id: string) => (tally.stats[id] = { ...blank, ...tally.stats[id] });
  for (const { id } of round.roster) {
    const award = round.awards[id]!;
    const stats = statsOf(id);
    stats.guesses += award.guesses;
    stats.discovered += award.discovered;
    stats.crown += award.survival + award.bonus;
    if (award.solvedAt !== null) {
      stats.solves++;
      if (id !== round.first) stats.chases++;
      const seconds = Math.max(1, Math.round(award.solvedAt));
      stats.fastest = stats.fastest ? Math.min(stats.fastest, seconds) : seconds;
    }
    if (id !== round.monarch) continue;
    if (round.first && round.prophecy === round.first) stats.prophecies++;
    const held = round.first
      ? Math.max(1, Math.floor(round.awards[round.first]!.solvedAt!))
      : guessingSeconds;
    if (held > stats.held) {
      stats.held = held;
      stats.riddle = round.secret;
    }
  }
  for (const { id, kind, text } of round.feed) {
    if (kind === "system") continue;
    const stats = statsOf(id);
    if (kind === "chat") stats.chats++;
    else if (text.length > stats.longest.length) stats.longest = text;
  }
  for (const { players } of sharedGuesses(round))
    players.forEach((left, index) => {
      for (const right of players.slice(index + 1)) {
        const key = [left, right].sort().join(" ");
        tally.twins[key] = (tally.twins[key] ?? 0) + 1;
      }
    });
}
/** Every honour someone has earned, in display order. */
export function earned({ stats, twins }: Tally): Honour[] {
  const everyone = Object.entries(stats).map(([id, own]) => ({ id, ...blank, ...own }));
  type Entry = (typeof everyone)[number];
  const given = new Map<HonourTitle, Omit<Honour, "title">>();
  const best = (
    title: HonourTitle,
    pick: (own: Entry) => number,
    detail: (top: number, winners: Entry[]) => string,
    { least = 1, lowest = false } = {},
  ) => {
    const scores = everyone.filter((own) => pick(own) >= least);
    if (!scores.length) return;
    const top = (lowest ? Math.min : Math.max)(...scores.map(pick));
    const winners = scores.filter((own) => pick(own) === top);
    given.set(title, { players: winners.map(({ id }) => id), detail: detail(top, winners) });
  };
  const count = (noun: string, many = `${noun}s`) => {
    return (amount: number) => `${amount} ${amount === 1 ? noun : many}`;
  };
  best("Trailblazer", (own) => own.discovered, count("letter"));
  best("Wordsmith", (own) => own.solves, count("solve"));
  best("Lightning Reflexes", (own) => own.fastest, count("second"), { lowest: true });
  best("Crown Keeper", (own) => own.crown, count("crown point"));
  best(
    "Royal Riddler",
    (own) => own.held,
    (held, winners) => {
      const words = winners.map((own) => own.riddle).join(" & ");
      return held >= guessingSeconds
        ? `${words}, never solved`
        : `${words}, ${count("second")(held)}`;
    },
  );
  best("True Prophet", (own) => own.prophecies, count("prophecy", "prophecies"));
  best("Power Behind the Throne", (own) => (own.solves ? 0 : own.discovered), count("letter"));
  best("Hot on Their Heels", (own) => own.chases, count("close chase"));
  const pair = Object.entries(twins).sort((left, right) => right[1] - left[1])[0];
  if (pair)
    given.set("Mind Twins", {
      players: pair[0].split(" "),
      detail: count("shared guess", "shared guesses")(pair[1]),
    });
  best(
    "Sesquipedalian",
    (own) => own.longest.length,
    (_, winners) => [...new Set(winners.map((own) => own.longest))].join(" & "),
    { least: 8 },
  );
  best("Court Jester", (own) => own.chats, count("message"), { least: 3 });
  return (Object.keys(honourHelp) as HonourTitle[]).flatMap((title) => {
    const honour = given.get(title);
    return honour ? [{ title, ...honour }] : [];
  });
}
const most = 6;
const always: HonourTitle[] = ["Trailblazer", "Wordsmith", "Lightning Reflexes"];
/** The honours to show: the main three, then whichever reach players who have none yet. */
export function honours(tally: Tally): Honour[] {
  const all = earned(tally);
  const shown = all.filter(({ title }) => always.includes(title));
  const rest = all.filter(({ title }) => !always.includes(title));
  // Starts from a different one each match, but the same one for everybody looking at this match.
  const guesses = Object.values(tally.stats).reduce((sum, own) => sum + own.guesses, 0);
  rest.push(...rest.splice(0, guesses % (rest.length || 1)));
  while (shown.length < most && rest.length) {
    const winners = new Set(shown.flatMap(({ players }) => players));
    const next = rest.findIndex(({ players }) => players.some((id) => !winners.has(id)));
    shown.push(...rest.splice(Math.max(0, next), 1));
  }
  return all.filter((honour) => shown.includes(honour));
}
