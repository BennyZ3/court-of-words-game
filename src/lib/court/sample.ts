export const views = [
  "game",
  "welcome",
  "lobby",
  "selection",
  "monarch",
  "countdown",
  "reveal",
  "coronation",
  "houses",
  "joining",
  "reconnecting",
  "disconnected",
  "expired",
] as const;
export type PreviewView = (typeof views)[number];
export const viewNames: Record<PreviewView, string> = {
  game: "Player gameplay",
  welcome: "Welcome",
  lobby: "Royal Court lobby",
  selection: "Monarch selection",
  monarch: "Monarch gameplay",
  countdown: "Final countdown",
  reveal: "Round reveal",
  coronation: "Coronation",
  houses: "Rival Houses",
  joining: "Joining",
  reconnecting: "Reconnecting",
  disconnected: "Disconnected",
  expired: "Room expired",
};
export const colours = ["gold", "lilac", "coral", "mint", "blue", "pink"] as const;
export const shapes = ["arch", "circle", "square"] as const;
export const expressions = ["smile", "wink", "smirk", "surprised", "sleepy", "cheeky"] as const;
export const accessories = [
  "none",
  "glasses",
  "monocle",
  "moustache",
  "jester",
  "bowtie",
  "flower",
] as const;
export type Accessory = (typeof accessories)[number];
export type Expression = (typeof expressions)[number];
export type Look = { colour: string; shape: string; expression: string; accessory: string };
export function randomLook(): Look {
  const pick = (list: readonly string[]) => list[Math.floor(Math.random() * list.length)]!;
  return {
    colour: pick(colours),
    shape: pick(shapes),
    expression: pick(expressions),
    accessory: pick(accessories),
  };
}
const guests = ["Iris", "Otto", "Rose", "Hugo"];
/** A name and look for a new bot, avoiding names already in the court. */
export function newBot(taken: string[]): Look & { name: string } {
  const names = taken.map((name) => name.toLowerCase());
  const free = [
    ...players.filter((player) => player.id !== "you"),
    ...guests.map((name) => ({ name, ...randomLook() })),
  ].find(({ name }) => !names.includes(name.toLowerCase()));
  return free ?? { name: "Bot", ...randomLook() };
}
export type Player = Look & { id: string; name: string; points: number };
export const players: Player[] = [
  {
    id: "leo",
    name: "Leo",
    colour: "coral",
    shape: "circle",
    expression: "smirk",
    accessory: "jester",
    points: 245,
  },
  {
    id: "ava",
    name: "Ava",
    colour: "lilac",
    shape: "square",
    expression: "wink",
    accessory: "monocle",
    points: 210,
  },
  {
    id: "you",
    name: "You",
    colour: "gold",
    shape: "arch",
    expression: "smile",
    accessory: "none",
    points: 205,
  },
  {
    id: "mia",
    name: "Mia",
    colour: "mint",
    shape: "circle",
    expression: "smile",
    accessory: "bowtie",
    points: 198,
  },
  {
    id: "jay",
    name: "Jay",
    colour: "blue",
    shape: "square",
    expression: "surprised",
    accessory: "glasses",
    points: 160,
  },
  {
    id: "nina",
    name: "Nina",
    colour: "pink",
    shape: "arch",
    expression: "cheeky",
    accessory: "flower",
    points: 140,
  },
];
export type FeedEntry = {
  id: number;
  player: string;
  text: string;
  kind: "guess" | "chat" | "system";
  points?: number;
};
export const sampleFeed: FeedEntry[] = [
  { id: 1, player: "mia", text: "Mia chose a word starting with C.", kind: "system" },
  { id: 2, player: "ava", text: "CAT", kind: "guess", points: 0 },
  { id: 3, player: "leo", text: "CHOCOLATE", kind: "guess", points: 10 },
  { id: 4, player: "you", text: "CHANGE", kind: "guess", points: 10 },
  { id: 5, player: "jay", text: "CHAMBER", kind: "guess", points: 10 },
  { id: 6, player: "nina", text: "CHAMPAGNE", kind: "guess", points: 10 },
  {
    id: 7,
    player: "mia",
    text: "A royal reminder: only matching letters from the start are revealed.",
    kind: "system",
  },
  { id: 8, player: "leo", text: "Can we beat the clock?", kind: "chat" },
];
export type SampleRound = {
  secret: string;
  prefix: string;
  frozen: boolean;
  lengthKnown: boolean;
  pendingPoints: number;
  /** Colour clues: letters found in place anywhere in the word, and those found last. */
  placed?: number[];
  fresh?: number[];
  /** When this board last gained a letter. */
  stirred?: number;
};
/** Colours a guess letter by letter: c is in place, m is elsewhere in the word, a is absent. */
export function colourGuess(guess: string, secret: string) {
  const spare = [...secret].filter((letter, index) => guess[index] !== letter);
  return Array.from(guess, (letter, index) => {
    if (secret[index] === letter) return "c";
    const found = spare.indexOf(letter);
    if (found < 0) return "a";
    // A repeated letter is only gold as often as the secret has it left.
    spare.splice(found, 1);
    return "m";
  }).join("");
}
/** `free` lifts the rule that a guess opens with the letters shown. */
export function submitSample(round: SampleRound, raw: string, free = false) {
  const guess = raw.trim().toUpperCase();
  if (guess.length < 2)
    return { round, error: "Your guess needs at least two letters.", points: 0, solved: false };
  if (!free && !guess.startsWith(round.prefix))
    return { round, error: `Start your guess with ${round.prefix}.`, points: 0, solved: false };
  if (round.lengthKnown && guess.length > round.secret.length && guess.startsWith(round.secret))
    return {
      round,
      error: "That guess is longer than the revealed word.",
      points: 0,
      solved: false,
    };
  const solved = guess === round.secret;
  if (round.frozen) return { round, points: 0, solved, error: "" };
  let matched = 0;
  while (matched < guess.length && guess[matched] === round.secret[matched]) matched++;
  const fresh = Math.max(0, matched - round.prefix.length);
  const points = fresh * 10 + (fresh >= 3 ? 10 : 0);
  return {
    round: {
      ...round,
      prefix: solved ? round.prefix : round.secret.slice(0, Math.max(matched, round.prefix.length)),
      frozen: solved,
      pendingPoints: solved ? points + 100 : 0,
    },
    points: solved ? 0 : points,
    solved,
    error: "",
  };
}

/** Edits needed to turn one word into another, counting a swapped pair as one. */
export function distance(left: string, right: string) {
  if (Math.abs(left.length - right.length) > 2) return 3;
  const rows = [Array.from({ length: right.length + 1 }, (_, index) => index)];
  for (let i = 1; i <= left.length; i++) {
    const row = [i];
    for (let j = 1; j <= right.length; j++) {
      const change = Number(left[i - 1] !== right[j - 1]);
      row[j] = Math.min(rows[i - 1]![j]! + 1, row[j - 1]! + 1, rows[i - 1]![j - 1]! + change);
      if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1])
        row[j] = Math.min(row[j]!, rows[i - 2]![j - 2]! + 1);
    }
    rows.push(row);
  }
  return rows[left.length]![right.length]!;
}
