import { expect, it } from "vitest";
import { CourtHub, limiter } from "../lib/court/cloud.server";
import { offensive } from "../lib/court/language.server";
import { answer, roomCodes, roomCommand } from "../lib/court/rooms.server";
import { collections } from "../lib/court/word-list";

it("limits each visitor separately and forgets after the window", () => {
  const allow = limiter(2, 1000);
  expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 3)]).toEqual([
    true,
    true,
    false,
    true,
  ]);
  expect(allow("a", 1000)).toBe(true);
});
it("allows every Oracle word but refuses offensive names and chat", () => {
  for (const { word } of collections.flat()) expect(offensive(word)).toBe(false);
  for (const text of ["Scunthorpe", "assassin", "classic pass", "Dickens"])
    expect(offensive(text)).toBe(false);
  expect(offensive("what the fuck")).toBe(true);
  expect(answer({ action: "create", name: "Sh1thead" })).toMatchObject({ status: 400 });
});
it("saves each court once until it changes, and deletes it once it closes", async () => {
  const kept = new Map<string, string>();
  let writes = 0;
  const hub = new CourtHub({
    list: async <T>() => new Map(kept) as Map<string, T>,
    put: async (key, value) => {
      writes++;
      kept.set(key, value);
    },
    delete: async (key) => kept.delete(key),
  });
  const { token, view } = roomCommand({ action: "create", name: "Ava" });
  await hub.save();
  const first = writes;
  await hub.save();
  expect(writes).toBe(first);
  expect(kept.has(`court:${view.code}`)).toBe(true);
  roomCommand({ action: "leave", code: view.code, token });
  expect(roomCodes()).not.toContain(view.code);
  await hub.save();
  expect(kept.has(`court:${view.code}`)).toBe(false);
  kept.set("court:DEAD00", "not json");
  await new CourtHub({
    list: async <T>() => new Map(kept) as Map<string, T>,
    put: async () => {},
    delete: async (key) => kept.delete(key),
  }).restore();
  expect(kept.has("court:DEAD00")).toBe(false);
});
