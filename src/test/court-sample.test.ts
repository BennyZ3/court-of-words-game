import { describe, it, expect } from "vitest";
import { submitSample, type SampleRound } from "@/lib/court/sample";
const base: SampleRound = {
  secret: "CANDLE",
  prefix: "C",
  frozen: false,
  lengthKnown: false,
  pendingPoints: 0,
};
describe("Preview round rules", () => {
  it("reveals consecutive letters only", () => {
    const r = submitSample(base, "CASTLE");
    expect(r.round.prefix).toBe("CA");
    expect(r.points).toBe(10);
  });
  it("awards 3+ discovery bonus", () => {
    expect(submitSample(base, "CANDY").points).toBe(40);
  });
  it("freezes public winning discoveries and queues scores", () => {
    const r = submitSample({ ...base, prefix: "CAND" }, "CANDLE");
    expect(r.round.prefix).toBe("CAND");
    expect(r.points).toBe(0);
    expect(r.round.pendingPoints).toBe(120);
    expect(r.round.frozen).toBe(true);
  });
  it("has no more discoveries in countdown", () => {
    expect(submitSample({ ...base, frozen: true }, "CANDY").points).toBe(0);
  });
  it("requires exact equality and rejects longer full matches after length reveal", () => {
    const s = { ...base, secret: "STAR", prefix: "S" };
    expect(submitSample(s, "STARFISH").solved).toBe(false);
    expect(submitSample({ ...s, lengthKnown: true }, "STARFISH").error).toContain("longer");
  });
});
