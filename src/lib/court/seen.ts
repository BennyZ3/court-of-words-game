import { definitions } from "./words";

const key = "court-words-seen";
/** How many recent words each device keeps. Also what a court will accept from it. */
export const seenLimit = 150;
/** Secret words this device has recently seen revealed, oldest first. */
export function seenWords(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((word): word is string => typeof word === "string").slice(-seenLimit)
      : [];
  } catch {
    return [];
  }
}
/** Notes a revealed word. Typed-in secrets are never suggested, so they are not kept. */
export function rememberWord(word: string) {
  if (!Object.hasOwn(definitions, word)) return;
  try {
    const words = [...seenWords().filter((item) => item !== word), word];
    localStorage.setItem(key, JSON.stringify(words.slice(-seenLimit)));
  } catch {
    /* Device preferences are optional. */
  }
}
