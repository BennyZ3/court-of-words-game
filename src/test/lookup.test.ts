import { afterEach, expect, it, vi } from "vitest";
import { decrees, type Card } from "../lib/court/engine";
import { choose, lookUp, related } from "../lib/court/lookup";
import { answer, roomCommand, type RoomView } from "../lib/court/rooms.server";
import { deal } from "../lib/court/words";

afterEach(() => vi.unstubAllGlobals());
const reply = (word: string, ...defs: string[]) =>
  vi.fn(async (url: string) =>
    Response.json(new URL(url).searchParams.get("sp") === word ? [{ word, defs }] : []),
  );

it("spots relatives of the secret without blocking ordinary words", () => {
  for (const [text, secret] of [
    ["an erupting volcano", "VOLCANOES"],
    ["to run fast", "RUNNING"],
    ["of the genus Giraffa", "GIRAFFE"],
    ["being happy", "HAPPINESS"],
    ["two cats", "CAT"],
    ["played on foot", "FOOTBALL"],
  ] as const)
    expect(related(text, secret)).toBe(true);
  expect(related("the stage of a play", "THEATRE")).toBe(false);
});
it("skips slang, pointers and giveaways, and suggests a category", () => {
  expect(
    choose("SHARK", ["n\t(slang) A cheat.", "n\tplural of shar", "n\tA large predatory fish. "]),
  ).toEqual({ definition: "A large predatory fish.", category: "Sea life" });
  expect(choose("JUMP", ["v\t(intransitive) To propel oneself upward."]).category).toBe("Actions");
  expect(choose("HAPPINESS", ["n\tThe emotion of being happy; joy."]).definition).toBe(
    "The emotion of being ___; joy.",
  );
  expect(choose("RUNNING", ["n\tA run."])).toEqual({});
  const long = choose("PIZZA", [`n\tA baked dish ${"with toppings ".repeat(20)}`]).definition!;
  expect(long.length).toBeLessThanOrEqual(140);
});
it("finds nothing, rather than failing, when the service is down or lacks the word", async () => {
  vi.stubGlobal("fetch", async () => Promise.reject(Error("offline")));
  expect(await lookUp("SHARK")).toEqual({});
  vi.stubGlobal("fetch", reply("other", "n\tSomething else entirely."));
  expect(await lookUp("SHARK")).toEqual({});
  vi.stubGlobal("fetch", reply("shark", "n\tA large predatory fish."));
  expect((await lookUp("SHARKS")).definition).toBe("A large predatory fish.");
});
it("deals clue Decrees only for what was found", () => {
  const deck = ["definition", "category", "length", "vowels", "random"] as Card[];
  expect(deal(deck, "SHARK").cards).toEqual(["length", "vowels", "random"]);
  expect(deal(deck, "SHARK", { category: "Sea life" }).cards).toContain("category");
  expect(deal(deck, "CANDLE", { definition: "Wrong." }).clues.definition).not.toContain("Wrong");
});
it("gives clues to the Monarch alone and looks each word up once", async () => {
  const fetch = reply("shark", "n\tA large predatory fish.");
  vi.stubGlobal("fetch", fetch);
  const host = roomCommand({ action: "create", name: "Host" });
  const code = host.view.code;
  const tokens = [host.token];
  for (const name of ["Ava", "Leo", "Mia"])
    tokens.push(roomCommand({ action: "join", code, name }).token);
  const run = (index: number, action: string, data: object = {}): RoomView =>
    roomCommand({ action, code, token: tokens[index], turn: 1, ...data }).view;
  run(0, "settings", { bypass: true });
  for (const index of tokens.keys()) run(index, "ready", { ready: true });
  run(0, "start");
  run(0, "lookup", { text: "shark" });
  run(0, "lookup", { text: "shark" });
  run(0, "lookup", { text: "BENNYSWORD" });
  await vi.waitFor(() =>
    expect(run(0, "sync").game).toMatchObject({
      lookups: { SHARK: { category: "Sea life" }, BENNYSWORD: {} },
    }),
  );
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(run(1, "sync"))).not.toMatch(/SHARK|predatory/);
  expect(answer({ action: "lookup", code, token: tokens[1], turn: 1, text: "SHARK" }).status).toBe(
    400,
  );
  const game = run(0, "lock", { text: "SHARK", category: "Not a category" }).game;
  if (game?.phase !== "active") throw Error("Expected play");
  expect(game.cards.map(({ card }) => card)).not.toContain(
    "category" satisfies keyof typeof decrees,
  );
  expect(JSON.stringify(run(1, "sync"))).not.toMatch(/SHARK|predatory/);
});
