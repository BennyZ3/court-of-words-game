import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Avatar } from "../components/court/Avatar";
import { useReactions } from "../components/court/useReactions";
import { roomCommand } from "../lib/court/rooms.server";
import {
  accessories,
  colours,
  expressions,
  players,
  randomLook,
  shapes,
} from "../lib/court/sample";

afterEach(() => vi.useRealTimers());

it("draws a different face for each expression, and a smile for old seats", () => {
  const draw = (expression: string) =>
    render(<Avatar player={{ ...players[0]!, expression }} />).container.innerHTML;
  expect(new Set(expressions.map(draw)).size).toBe(expressions.length);
  expect(draw(undefined as unknown as string)).toBe(draw("smile"));
});
it("draws each accessory, but never a jester hat under the crown", () => {
  const draw = (accessory: string, crowned = false) =>
    render(<Avatar player={{ ...players[0]!, accessory }} crowned={crowned} />).container.innerHTML;
  expect(new Set(accessories.map((accessory) => draw(accessory))).size).toBe(accessories.length);
  expect(draw(undefined as unknown as string)).toBe(draw("none"));
  expect(draw("jester", true)).toBe(draw("none", true));
  expect(draw("glasses", true)).not.toBe(draw("none", true));
});
it("says who wears the crown and how they feel", () => {
  render(<Avatar player={players[0]!} mood="asleep" crowned />);
  expect(screen.getByRole("img", { name: "Leo's avatar, asleep, wearing the crown" })).toBeTruthy();
});
it("picks a random look the server accepts and passes on to others", () => {
  const looks = Array.from({ length: 200 }, randomLook);
  expect(new Set(looks.map((look) => look.colour)).size).toBe(colours.length);
  expect(new Set(looks.map((look) => look.shape)).size).toBe(shapes.length);
  expect(new Set(looks.map((look) => look.expression)).size).toBe(expressions.length);
  expect(new Set(looks.map((look) => look.accessory)).size).toBe(accessories.length);
  const { code } = roomCommand({ action: "create", name: "Ava", ...looks[0] }).view;
  const { members } = roomCommand({ action: "join", code, name: "Old page" }).view;
  expect(members).toMatchObject([looks[0], { expression: "smile", accessory: "none" }]);
});
it("reacts to new guesses for a moment, ignoring old ones and chat", () => {
  vi.useFakeTimers();
  const guess = (key: number, id: string, found: number) => ({ key, id, kind: "guess", found });
  const old = [guess(0, "leo", 1)];
  const hook = renderHook(({ entries }) => useReactions(entries), {
    initialProps: { entries: old },
  });
  const moods = () => ["leo", "ava", "mia"].map(hook.result.current);
  expect(moods()).toEqual([undefined, undefined, undefined]);
  const first = [...old, guess(1, "ava", 2), { ...guess(2, "mia", 0), kind: "chat" }];
  hook.rerender({ entries: first });
  expect(moods()).toEqual([undefined, "delighted", undefined]);
  act(() => void vi.advanceTimersByTime(1500));
  hook.rerender({ entries: [...first, guess(3, "leo", 0)] });
  act(() => void vi.advanceTimersByTime(1500));
  expect(moods()).toEqual(["focused", undefined, undefined]);
  act(() => void vi.advanceTimersByTime(1500));
  expect(moods()).toEqual([undefined, undefined, undefined]);
});
