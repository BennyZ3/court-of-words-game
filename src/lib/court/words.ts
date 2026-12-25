import { guess, side, tick, canPlay, playCard, type Round, type Card } from "./engine";
export const levels = ["Familiar", "Curious", "Challenging", "Obscure", "Expert"];
const collections = [
  {
    CANDLE: "A wick in wax that burns to give light.",
    MEADOW: "A grassy field, often filled with wildflowers.",
    PUZZLE: "A problem designed to test ingenuity.",
    GARDEN: "A place for growing plants.",
    WINDOW: "An opening that admits light.",
    BUTTON: "A small fastening or pressable control.",
    BUTTERFLY: "An insect with broad, often colourful wings.",
    CHAMPION: "A winner or a supporter of a cause.",
  },
  {
    COMPASS: "An instrument for finding direction.",
    GLACIER: "A slow-moving mass of ice.",
    VELVET: "Fabric with a short, soft pile.",
    ECLIPSE: "The obscuring of one celestial body by another.",
    LANTERN: "A lamp inside a protective case.",
    ORBIT: "A curved path around another body.",
    MOSAIC: "A picture assembled from small pieces.",
    TUNDRA: "A cold, largely treeless landscape.",
  },
  {
    PARADOX: "A seemingly contradictory statement that may be true.",
    CATALYST: "Something that speeds up change.",
    NOSTALGIA: "Fond longing for the past.",
    RESILIENT: "Able to recover after difficulty.",
    ELOQUENT: "Fluent and expressive.",
    CRESCENDO: "A gradual increase in loudness.",
    WISTFUL: "Full of gentle longing.",
    LABYRINTH: "An intricate maze.",
  },
  {
    PETRICHOR: "The earthy scent of rain on dry ground.",
    EPHEMERAL: "Lasting only a short time.",
    LIMINAL: "At the threshold between two states.",
    MELLIFLUOUS: "Sweet and smooth to hear.",
    LACONIC: "Using very few words.",
    GOSSAMER: "A fine, delicate thread or fabric.",
    PALIMPSEST: "A rewritten page retaining traces of earlier text.",
    NEBULOUS: "Vague or cloudlike.",
  },
  {
    SUSURRUS: "A soft whispering sound.",
    INEFFABLE: "Beyond description in words.",
    QUIXOTIC: "Idealistic to an impractical degree.",
    PERSPICACIOUS: "Quick to notice and understand things.",
    SYZYGY: "An alignment of three celestial bodies.",
    OBDURATE: "Stubbornly refusing to change.",
    APRICITY: "The warmth of the sun in winter.",
    LUCUBRATION: "Intensive study, especially at night.",
  },
];
export const definitions: Record<string, string> = Object.assign({}, ...collections);
const categories: Record<string, string> = {
  CANDLE: "Lighting",
  MEADOW: "Landscape",
  PUZZLE: "Pastimes",
  GARDEN: "Outdoors",
  WINDOW: "Architecture",
  BUTTON: "Clothing",
  BUTTERFLY: "Insects",
  CHAMPION: "Competition",
  COMPASS: "Navigation",
  GLACIER: "Geography",
  VELVET: "Textiles",
  ECLIPSE: "Astronomy",
  LANTERN: "Lighting",
  ORBIT: "Astronomy",
  MOSAIC: "Art",
  TUNDRA: "Geography",
  PARADOX: "Logic",
  CATALYST: "Chemistry",
  NOSTALGIA: "Emotion",
  RESILIENT: "Personal traits",
  ELOQUENT: "Communication",
  CRESCENDO: "Music",
  WISTFUL: "Emotion",
  LABYRINTH: "Navigation",
  PETRICHOR: "Weather",
  EPHEMERAL: "Time",
  LIMINAL: "Transitions",
  MELLIFLUOUS: "Sound",
  LACONIC: "Communication",
  GOSSAMER: "Materials",
  PALIMPSEST: "Writing",
  NEBULOUS: "Clarity",
  SUSURRUS: "Sound",
  INEFFABLE: "Expression",
  QUIXOTIC: "Personal traits",
  PERSPICACIOUS: "Personal traits",
  SYZYGY: "Astronomy",
  OBDURATE: "Personal traits",
  APRICITY: "Weather",
  LUCUBRATION: "Study",
};
export function deal(deck: Card[], secret: string) {
  const clues: Partial<Record<"category" | "definition", string>> = {};
  const category = categories[secret],
    definition = definitions[secret];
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
export function shuffle<T>(list: T[]) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}
export function draw(level: number, used: string[]) {
  const pool = level < 0 ? Object.keys(definitions) : Object.keys(collections[level]!);
  const fresh = pool.filter((word) => !used.includes(word));
  return shuffle(
    fresh.length ? fresh : Object.keys(definitions).filter((word) => !used.includes(word)),
  ).slice(0, 3);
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
export function advance(round: Round, now: number, words: Dictionary) {
  const bots = round.roster.filter((player) => player.id !== "you" && player.id !== round.monarch);
  for (let second = Math.floor(round.elapsed) + 1; second <= now && !round.done; second++) {
    tick(round, second);
    if (round.done) break;
    if (round.monarch && round.monarch !== "you" && [6, 18, 48, 66].includes(second)) {
      const card = round.cards.find(
        (item) => (second !== 6 || item === "early") && canPlay(round, item),
      );
      if (card) playCard(round, card);
    }
    if (second % 4) continue;
    const bot = bots[Math.floor(Math.random() * bots.length)]!;
    const board = round.boards[side(round, bot.id)]!;
    const remaining = round.secret.length - board.prefix.length;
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
    const choice = solve ? round.secret : options[Math.floor(Math.random() * options.length)];
    if (choice) guess(round, bot.id, choice, words.valid);
  }
  tick(round, now);
}
