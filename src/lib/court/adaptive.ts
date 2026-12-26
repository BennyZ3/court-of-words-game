import { guessingSeconds, side, type Round } from "./engine";
import { levels } from "./word-list";

/** Seconds that must be left for a solve to count as comfortable. */
export const comfort = 30;
/** Whether a mode lets the game choose the words, so that it can also choose how hard they are. */
export const oracleModes = (mode: string) => mode === "The Royal Oracle" || mode === "Rival Houses";
/**
 * The level for the next word. A comfortable solve by a person steps up, a word left mostly hidden
 * steps down, and anything close stays put. Letters given away for free do not count as found.
 */
export function adapt(level: number, round: Round, isBot: (id: string) => boolean) {
  const solves = round.roster
    .filter(({ id }) => !isBot(id))
    .map(({ id }) => round.awards[id]!.solvedAt)
    .filter((time) => time !== null);
  const found = [0, 1].map((team) =>
    round.roster
      .filter(({ id }) => side(round, id) === team)
      .reduce((sum, { id }) => sum + round.awards[id]!.discovered, 0),
  );
  const [step, reason] = solves.length
    ? Math.min(...solves) <= guessingSeconds - comfort
      ? [1, "solved with time to spare"]
      : [0, "solved, but only just"]
    : round.first
      ? [0, "a bot got there first"]
      : Math.max(...found) * 2 >= round.secret.length - 1
        ? [0, "so close, with at least half the letters found"]
        : [-1, "too few letters found"];
  const next = Math.min(levels.length - 1, Math.max(0, level + step));
  const move = next > level ? "Stepping up to" : next < level ? "Stepping down to" : "Staying on";
  return { level: next, note: `${move} ${levels[next]}: ${reason}.` };
}
