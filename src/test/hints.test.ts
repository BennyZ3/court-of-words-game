import { expect, it } from "vitest";
import { createRound, guess } from "../lib/court/engine";
import { guessFeedback, lobbyStatus } from "../lib/court/hints";
import { players } from "../lib/court/sample";

const names = ["Host", "Ava", "Leo", "Mia", "Jay"];
const lobby = (size: number, changes: Record<string, object> = {}, extra: object = {}) => ({
  mode: "Seize the Crown" as const,
  me: "Host",
  host: "Host",
  members: names.slice(0, size).map((name, index) => ({
    id: name,
    name,
    house: index % 2,
    ready: true,
    connected: true,
    ...changes[name],
  })),
  ...extra,
});
it("says exactly what the lobby is waiting for", () => {
  expect(lobbyStatus(lobby(1))).toBe("Need 1 more player to start. Invite a friend or add a bot.");
  expect(lobbyStatus(lobby(2))).toContain("Start the match");
  expect(lobbyStatus(lobby(2, { Ava: { house: 0 } }, { mode: "Rival Houses" }))).toContain(
    "Each house needs",
  );
  expect(lobbyStatus(lobby(4, { Leo: { connected: false } }))).toBe(
    "Waiting for Leo to reconnect.",
  );
  expect(lobbyStatus(lobby(4, { Host: { ready: false } }))).toContain("Tap Ready up");
  const waiting = { Ava: { ready: false }, Leo: { ready: false }, Mia: { ready: false } };
  expect(lobbyStatus(lobby(5, waiting))).toBe("Waiting for Ava, Leo and 1 more to be ready.");
  expect(lobbyStatus(lobby(4))).toContain("Start the match");
  expect(lobbyStatus(lobby(4, {}, { me: "Ava" }))).toContain("Waiting for Host to start");
});
it("reports what each guess uncovered", () => {
  const round = createRound("CANDLE", "mia", players);
  guess(round, "ava", "CASTLE", () => true);
  guess(round, "leo", "CARROT", () => true);
  expect(round.feed.map((entry) => guessFeedback(entry.found!, entry.points))).toEqual([
    "1 new letter, +10.",
    "No new letters. Try another word.",
  ]);
});
