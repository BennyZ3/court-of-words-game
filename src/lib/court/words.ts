import {
  guess,
  side,
  tick,
  canPlay,
  playCard,
  lettersFound,
  type Round,
  type Card,
} from "./engine";
import type { Found } from "./lookup";
import { collections, levels } from "./word-list";
export { levels };
const every = collections.flat();
export const definitions: Record<string, string> = Object.fromEntries(
  every.map(({ word, definition }) => [word, definition]),
);
const curatedCategories: Record<string, string> = Object.fromEntries(
  every.map(({ word, category }) => [word, category]),
);
const lookalikes: Record<string, string> = {
  "0": "O",
  "1": "I",
  "3": "E",
  "4": "A",
  "5": "S",
  "7": "T",
  "@": "A",
  $: "S",
};
/** Edits needed to turn one word into another, counting a swapped pair as one. */
function distance(left: string, right: string) {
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
/**
 * Whether a chat message gives the answer away. `fuzzy` also catches misspellings: use it only for
 * people who already know the answer, or a refusal would tell a guesser they are close.
 */
export function spoils(text: string, secret: string, fuzzy: boolean) {
  const plain = text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[013457@$]/g, (mark) => lookalikes[mark]!);
  if (plain.replace(/[^A-Z]/g, "").includes(secret)) return true;
  if (!fuzzy) return false;
  const reversed = [...secret].reverse().join("");
  const allowed = secret.length >= 8 ? 2 : secret.length >= 5 ? 1 : 0;
  return plain
    .split(/[^A-Z]+/)
    .some((word) => word && (word === reversed || distance(word, secret) <= allowed));
}
/** Chooses the Decrees a word can support. `found` supplies clues for words outside the collection. */
export function deal(deck: Card[], secret: string, found: Found = {}) {
  const clues: Partial<Record<"category" | "definition", string>> = {};
  const category = curatedCategories[secret] ?? found.category,
    definition = definitions[secret] ?? found.definition;
  if (category && !category.toUpperCase().includes(secret))
    clues.category = `Category: ${category}`;
  if (definition && !definition.toUpperCase().includes(secret))
    clues.definition = `Definition: ${definition}`;
  const cards: Card[] = [];
  for (const card of deck) {
    if ((card === "category" || card === "definition") && !clues[card]) continue;
    if (secret.length < 3 && ["next", "double", "random", "last"].includes(card)) continue;
    if (secret.length < 4 && card === "double") continue;
    if (
      (card === "early" && cards.includes("length")) ||
      (card === "length" && cards.includes("early"))
    )
      continue;
    cards.push(card);
    if (cards.length === 3) break;
  }
  return { cards, clues };
}
/** The starting level for suggested words: Challenging. */
export const defaultLevel = 2;
export function shuffle<T>(list: T[]) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}
/** Three unused words, falling back to other levels and then to repeats rather than running dry. */
export function draw(level: number, used: string[]) {
  const pool = collections[level]!;
  const fresh = (list: typeof every) =>
    list.map(({ word }) => word).filter((word) => !used.includes(word));
  const options = [pool, every].map(fresh).find((list) => list.length >= 3);
  return shuffle(options ?? pool.map(({ word }) => word)).slice(0, 3);
}
export function dictionary(entries: string[]) {
  const words = new Set([
    ...entries.filter((word) => /^[a-z]{2,}$/.test(word)).map((word) => word.toUpperCase()),
    ...Object.keys(definitions),
  ]);
  const byPrefix = new Map<string, string[]>();
  for (const word of words) {
    const key = word.slice(0, 2);
    if (!byPrefix.has(key)) byPrefix.set(key, []);
    byPrefix.get(key)!.push(word);
  }
  return {
    valid: (word: string) => words.has(word),
    candidates: (prefix: string) =>
      prefix.length === 1
        ? Object.keys(definitions).filter((word) => word.startsWith(prefix))
        : (byPrefix.get(prefix.slice(0, 2)) ?? []).filter((word) => word.startsWith(prefix)),
    suggest(word: string) {
      if (word.length < 2 || word.length > 35 || words.has(word)) return "";
      for (let index = 0; index <= word.length; index++) {
        const left = word.slice(0, index),
          right = word.slice(index);
        for (const candidate of [
          left + right.slice(1),
          left + right.slice(1, 2) + right.slice(0, 1) + right.slice(2),
        ])
          if (words.has(candidate)) return candidate;
        for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ")
          for (const candidate of [left + letter + right.slice(1), left + letter + right])
            if (words.has(candidate)) return candidate;
      }
      return "";
    },
  };
}
export type Dictionary = ReturnType<typeof dictionary>;
/** Moves a round on to `now`, with the bots guessing and playing Decrees along the way. */
export function advance(
  round: Round,
  now: number,
  words: Dictionary,
  isBot = (id: string) => id !== "you",
) {
  const bots = round.roster.filter((player) => isBot(player.id) && player.id !== round.monarch);
  for (let second = Math.floor(round.elapsed) + 1; second <= now && !round.done; second++) {
    tick(round, second);
    if (round.done) break;
    if (round.monarch && isBot(round.monarch) && [6, 18, 48, 66].includes(second)) {
      const card = round.cards.find(
        (item) => (second !== 6 || item === "early") && canPlay(round, item),
      );
      if (card) playCard(round, card);
    }
    if (second % 4 || !bots.length) continue;
    const bot = bots[Math.floor(Math.random() * bots.length)]!;
    const board = round.boards[side(round, bot.id)]!;
    const remaining = round.secret.length - lettersFound(board);
    const target = round.secret.slice(
      0,
      board.prefix.length + Number(second % 12 === 0 && remaining > 1),
    );
    const options = words
      .candidates(target)
      .filter(
        (word) => word !== board.prefix && !word.startsWith(round.secret) && word.length <= 14,
      );
    const clueBoost =
      (round.used.includes("definition") ? 0.32 : 0) +
      (round.used.includes("category") ? 0.1 : 0) +
      (round.randomIndex >= board.prefix.length ? 0.1 : 0) +
      (board.lengthKnown ? 0.05 : 0);
    const solve =
      (second >= 24 || round.used.length > 0) &&
      Math.random() < Math.min(0.9, (remaining <= 1 ? 0.55 : second / 190) + clueBoost);
    // With colour clues, prefer words that keep the letters already in place.
    const fitting = options.filter((word) =>
      board.placed?.every((index) => word[index] === round.secret[index]),
    );
    const pool = fitting.length ? fitting : options;
    const choice = solve ? round.secret : pool[Math.floor(Math.random() * pool.length)];
    if (choice) guess(round, bot.id, choice, words.valid);
  }
  tick(round, now);
}
