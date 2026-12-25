import { collections } from "./word-list";

/** What is known about a word the Monarch typed in. Either part may be missing. */
export type Found = { definition?: string; category?: string };

const topics: Record<string, string> = {
  Animals:
    "animal mammal ruminant rodent reptile amphibian marsupial primate feline canine carnivore herbivore cattle livestock",
  Appearance: "hue colour color coloured colored",
  Architecture: "architectural arch column",
  Art: "painting sculpture artist drawing",
  Astronomy: "star stars galaxy celestial planet astronomical moon",
  Birds: "bird birds waterfowl",
  Body: "organ anatomy limb skull bone muscle torso",
  Books: "book books novel",
  Buildings: "building house dwelling tower",
  Celebrations: "festival holiday celebration party",
  Chemistry: "chemical element compound acid",
  Clothing: "garment clothing worn footwear shoe",
  Communication: "message speech talk conversation",
  Containers: "container vessel receptacle",
  Drinks: "beverage drink drinks liquor alcoholic wine",
  Emotion: "emotion feeling fear anger joy sadness",
  Fantasy: "magic magical mythical mythology legendary undead supernatural fairy ghost soul spirit",
  Food: "food dish dairy fruit vegetable edible meat bread dessert confection cake sauce soup eaten",
  Furnishings: "furniture seat",
  Games: "game games toy puzzle",
  Geography: "mountain mountainous fissure river valley desert island coast landform",
  History: "historical ancient medieval",
  Industry: "factory manufacture mining",
  Insects: "insect insects butterfly beetle arthropod arthropods arachnid",
  Kitchenware: "cooking kitchen utensil cutlery",
  Language: "word words language grammar",
  Lighting: "light lamp",
  Materials: "metal material mineral rock wood plastic",
  Medicine: "physician medical disease illness medicine drug",
  Money: "money currency coin financial",
  Movement: "speed swiftly rapidly motion",
  Music: "musical music instrument song",
  Places: "place city town country",
  Plants: "plant plants tree flower shrub herb flowering",
  Science: "scientific physics biology electricity electronic computer",
  Seafaring: "ship boat sailing sailor",
  "Sea life": "fish marine aquatic crustacean mollusc mollusk cephalopod",
  Sport: "sport sports athletic exercise ball racket",
  Study: "school teaches student education learning",
  Theatre: "theatre theater actor stage",
  Time: "time period day month year hour",
  Tools: "tool tools device machine",
  Transport: "vehicle aircraft locomotive railway",
  Weapons: "weapon weapons firearm",
  Weather: "weather atmosphere precipitation wind storm",
};
const byKeyword = new Map(
  Object.entries(topics).flatMap(([topic, list]) =>
    list.split(" ").map((keyword) => [keyword, topic] as const),
  ),
);
/** Everything a Monarch may choose from: the Oracle's own categories and the topics above. */
export const categories = [
  ...new Set([...collections.flat().map(({ category }) => category), ...Object.keys(topics)]),
].sort();

const wordsIn = (text: string) => text.toUpperCase().match(/[A-Z]+/g) ?? [];
/** Whether text uses the secret or an obvious relative of it, such as VOLCANO for VOLCANOES. */
export function related(text: string, secret: string) {
  return wordsIn(text).some((word) => {
    if (word === secret) return true;
    const [short, long] = word.length < secret.length ? [word, secret] : [secret, word];
    if (short.length < 4)
      return (
        short.length > 1 &&
        long.startsWith(short) &&
        new RegExp(`^${short.at(-1)}?(S|ES|ED|ER|ING|Y)$`).test(long.slice(short.length))
      );
    let shared = 0;
    while (shared < short.length && short[shared] === long[shared]) shared++;
    return shared >= Math.max(4, Math.ceil(short.length * 0.7));
  });
}

const unhelpful =
  /archaic|obsolete|slang|vulgar|offensive|derogatory|dated|figurative|rare|informal|usually with|in the plural|ethnic/i;
const pointer =
  /^(plural|alternative|past|present participle|misspelling|initialism|abbreviation|synonym|comparative|superlative|third-person|a (surname|census|male|female|village|river))\b/i;
function tidy(raw: string) {
  const label = raw.match(/^(\([^)]*\)\s*)+/)?.[0] ?? "";
  let text = raw.slice(label.length).trim();
  // Everyday senses start with a capital; the rest are mostly titles and trade names.
  if (unhelpful.test(label) || pointer.test(text) || !/^[A-Z]/.test(text)) return "";
  if (text.length > 140)
    text = text
      .replace(/\s*\([^)]*\)/g, "")
      .split(/[;:]|\. /)[0]!
      .trim();
  if (text.length > 140) {
    const start = text.slice(0, 138);
    const comma = start.lastIndexOf(",");
    text = `${comma > 70 ? start.slice(0, comma) : start.replace(/[\s,]+\S*$/, "")}…`;
  }
  text = text.replace(/[\s,;:]+$/, "");
  return /[.…]$/.test(text) ? text : `${text}.`;
}
/**
 * Picks a main meaning, blanking any relative of the secret, and the category it suggests. Later
 * meanings are ignored: they are often obscure enough to mislead.
 */
export function choose(
  secret: string,
  definitions: string[],
  refuse: (text: string) => boolean = () => false,
): Found {
  for (const line of definitions.slice(0, 3)) {
    const [part = "", raw = ""] = line.split("\t");
    const definition = tidy(raw.trim()).replace(/[A-Za-z]+/g, (word) =>
      related(word, secret) ? "___" : word,
    );
    if (wordsIn(definition).length < 3 || refuse(definition)) continue;
    const found = wordsIn(definition).map((word) => word.toLowerCase());
    const category =
      part === "v"
        ? "Actions"
        : (found.map((word) => byKeyword.get(word)).find(Boolean) ??
          (found.some((word) => ["person", "someone", "one"].includes(word)) ? "People" : ""));
    return category && !related(category, secret) ? { definition, category } : { definition };
  }
  return {};
}
/**
 * Looks a word up in Datamuse, which is free and needs no key. Only the word itself is sent. Any
 * failure simply means no clues, so a round never waits on it.
 */
export async function lookUp(secret: string, refuse?: (text: string) => boolean): Promise<Found> {
  const spellings =
    secret.length > 3 && /[^S]S$/.test(secret) ? [secret, secret.slice(0, -1)] : [secret];
  try {
    for (const spelling of spellings) {
      const response = await fetch(
        `https://api.datamuse.com/words?sp=${spelling.toLowerCase()}&md=d&max=1`,
        { signal: AbortSignal.timeout(4000) },
      );
      if (!response.ok) return {};
      const [entry] = (await response.json()) as { word: string; defs?: string[] }[];
      if (entry?.word.toUpperCase() !== spelling) continue;
      const found = choose(secret, entry.defs ?? [], refuse);
      if (found.definition) return found;
    }
  } catch {
    // Offline or busy: the Monarch can still pick a category.
  }
  return {};
}
