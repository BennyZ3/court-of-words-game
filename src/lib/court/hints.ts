import { comfort } from "./adaptive";
import { levelBonus, minPlayers, rescueAfter, type Assist, type modes } from "./engine";
import type { RoomView } from "./rooms.server";

/** The game in a sentence, for people who have never seen it. */
export const summary =
  "One player picks a secret word. Everyone else races to uncover it, one letter at a time.";

export const modeHelp: Record<(typeof modes)[number], string> = {
  "Seize the Crown":
    "Solve the word first and you take the crown, so you choose the next one. If nobody solves it, the crown stays put, for three rounds at most.",
  "Royal Rotation":
    "Everyone takes the same number of turns choosing the word while the others guess. Highest total wins.",
  "The Royal Oracle":
    "Nobody wears the crown. The game picks every word and you all race to solve it.",
  "Rival Houses":
    "Two teams race to solve the same word. You see your own house’s guesses, but only how many letters your rivals have.",
};
export const difficultyHelp =
  "Familiar means everyday words. Each step up is rarer, all the way to Expert.";
export const adaptiveHelp = `Starts at the level above. Solve a word with ${comfort} seconds to spare and the next one steps up. If nobody solves it, the next one steps down. A last-minute solve, or missing by one letter, stays put.`;
export const bonusHelp = `Letters and solves earn ${levelBonus}% more for each level above Familiar.`;
export const suggestionHelp =
  "Sets how rare the suggested words are. Whoever wears the crown can still type their own.";
/** What each kind of help for guessers is called, and does. */
export const assistHelp: Record<Assist, [name: string, effect: string]> = {
  colourClues: [
    "Colour clues",
    "Colours every letter guessed: green is in the right place, gold is in the word but elsewhere, grey isn’t in it. Green letters turn over wherever they are.",
  ],
  tracker: [
    "Letter tracker",
    "Keeps a list above the guess box of gold letters still to place and grey ones ruled out.",
  ],
  anyWord: ["Guess any word", "Guesses no longer have to begin with the letters shown."],
  rescue: [
    "Rescue letter",
    `Turns over a letter for free after ${rescueAfter} seconds without a new one.`,
  ],
  category: [
    "Opening category",
    "Shows the word’s category from the start, if it has one. Replaces the In Plain Sight decree.",
  ],
  nudge: ["So close!", "Privately tells you when your guess is one letter away from the answer."],
};
export const nudge = "So close! One letter away.";
export const bypassHelp =
  "Lets whoever wears the crown use names and inside jokes. Guessers aren’t told, so warn them first.";

const list = (names: string[]) =>
  names.length < 3
    ? names.join(" and ")
    : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
/** What the lobby is waiting for, in words. */
export function lobbyStatus({
  members,
  mode,
  me,
  host,
}: Pick<RoomView, "mode" | "me" | "host"> & {
  members: Pick<RoomView["members"][number], "id" | "name" | "house" | "ready" | "connected">[];
}) {
  const missing = minPlayers - members.length;
  if (missing > 0)
    return `Need ${missing} more player${missing === 1 ? "" : "s"} to start.${me === host ? " Invite a friend or add a bot." : ""}`;
  if (
    mode === "Rival Houses" &&
    [0, 1].some((house) => !members.some((member) => member.house === house))
  )
    return "Each house needs at least one player.";
  const offline = members.filter((member) => !member.connected);
  if (offline.length) return `Waiting for ${list(offline.map(({ name }) => name))} to reconnect.`;
  const others = members.filter((member) => !member.ready && member.id !== me);
  if (members.some((member) => member.id === me && !member.ready))
    return others.length
      ? "Tap Ready up when you’re set."
      : "Everyone else is ready. Tap Ready up when you’re set.";
  if (others.length) return `Waiting for ${list(others.map(({ name }) => name))} to be ready.`;
  return me === host
    ? "Everyone’s ready. Start the match below."
    : `Everyone’s ready. Waiting for ${members.find(({ id }) => id === host)?.name ?? "the host"} to start.`;
}
/** What a public guess achieved. */
export const guessFeedback = (found: number, points: number) =>
  found
    ? `${found} new letter${found === 1 ? "" : "s"}, +${points}.`
    : `No new letters${points ? `, +${points}` : ""}. Try another word.`;

const key = "court-has-guessed";
/** Whether this device has ever made a guess, so the first-guess hint can retire. */
export function hasGuessed() {
  try {
    return localStorage.getItem(key) === "yes";
  } catch {
    return false;
  }
}
export function rememberGuess() {
  try {
    localStorage.setItem(key, "yes");
  } catch {
    /* Device preferences are optional. */
  }
}
