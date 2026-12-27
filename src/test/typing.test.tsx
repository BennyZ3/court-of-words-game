import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useGuessBox } from "@/components/court/useGuessBox";
import { reactionTime, settle } from "@/lib/court/typing";

const box = (opening: string) =>
  renderHook(({ opening }) => useGuessBox(opening), { initialProps: { opening } });

describe("guess box", () => {
  it("never rewrites a guess in progress", () => {
    const { result, rerender } = box("CH");
    act(() => void result.current.type("CHI"));
    rerender({ opening: "CHAM" });
    expect(result.current.text).toBe("CHI");
    expect(result.current.offer).toBe(true);
    act(() => void result.current.type("CH"));
    expect(result.current.text).toBe("CH");
  });
  it("stays empty when emptied, and refills on request", () => {
    const { result, rerender } = box("CH");
    act(() => result.current.clear());
    rerender({ opening: "CHA" });
    expect(result.current.text).toBe("");
    act(() => result.current.reset());
    expect(result.current.text).toBe("CHA");
  });
  it("starts empty but offers the opening when any word is allowed", () => {
    const { result, rerender } = renderHook(({ prefix }) => useGuessBox(prefix, true), {
      initialProps: { prefix: "CH" },
    });
    expect(result.current).toMatchObject({ text: "", offer: true });
    act(() => result.current.fill());
    expect(result.current).toMatchObject({ text: "CH", offer: false });
    rerender({ prefix: "CHA" });
    expect(result.current).toMatchObject({ text: "CH", offer: true });
    act(() => result.current.reset());
    expect(result.current).toMatchObject({ text: "", offer: true });
  });
  it("counts a letter once when it is solved as the player types it", () => {
    const { result, rerender } = box("CH");
    rerender({ opening: "CHAM" });
    act(() => void result.current.type("CHAMa"));
    expect(result.current.text).toBe("CHa");
    act(() => void result.current.type("CHam"));
    expect(result.current.text).toBe("CHam");
  });
  it("leaves double letters alone once the player has had time to look", () => {
    const growth = { from: "BA", to: "BAL", at: 0 };
    const at = (now: number) => settle("BALL", { opening: "BAL", sending: "", growth, now });
    expect(at(reactionTime - 1)).toBe("BAL");
    expect(at(reactionTime)).toBe("BALL");
  });
  it("starts a new guess when typing before the last one is answered", () => {
    const { result } = box("CH");
    act(() => void result.current.type("CHAIR"));
    let answer = (_: boolean) => {};
    act(() => void (answer = result.current.dispatch()));
    act(() => void result.current.type("CHAIRo"));
    expect(result.current.text).toBe("CHo");
    act(() => answer(true));
    expect(result.current.text).toBe("CHo");
  });
  it("clears an accepted guess and keeps a refused one", () => {
    const { result } = box("CH");
    act(() => void result.current.type("CHAIR"));
    act(() => result.current.dispatch()(false));
    expect(result.current.text).toBe("CHAIR");
    act(() => result.current.dispatch()(true));
    expect(result.current.text).toBe("CH");
  });
});
