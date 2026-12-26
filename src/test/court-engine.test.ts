import { describe, expect, it, vi } from "vitest";
import {
  createRound,
  guess,
  tick,
  playCard,
  total,
  canPlay,
  decrees,
  type Card,
} from "../lib/court/engine";
import { players } from "../lib/court/sample";
import { advance, deal, definitions, dictionary, draw, levels } from "../lib/court/words";
const valid = () => true;
describe("Local matches", () => {
  it("allows bots to beat an opening definition bounty", () => {
    const round = createRound("CANDLE", "you", players, false, "", ["definition"], {
      definition: "A wick in wax.",
    });
    playCard(round, "definition");
    const random = vi.spyOn(Math, "random").mockReturnValue(0.25);
    try {
      advance(round, 20, dictionary([]));
    } finally {
      random.mockRestore();
    }
    expect(round.first).toBeTruthy();
    expect(round.awards["you"]?.bonus).toBe(0);
  });
  it("publishes curated clues only when played and substitutes unsupported cards", () => {
    const deck: Card[] = ["category", "definition", "double", "random", "length", "vowels", "both"];
    expect(deal(deck, "OX").cards).toEqual(["length", "vowels", "both"]);
    for (const word of Object.keys(definitions)) {
      const { cards, clues } = deal(deck, word);
      const round = createRound(word, "you", players, false, "", cards, clues);
      expect(round.feed).toHaveLength(0);
      playCard(round, "category");
      tick(round, 20);
      playCard(round, "definition");
      tick(round, 30);
      expect(round.awards["you"]?.bonus).toBe(65);
      expect(round.feed.map((entry) => entry.text)).toContain(`Definition: ${definitions[word]}`);
    }
    expect(deal(Object.keys(decrees) as Card[], "BENNYSWORD").cards).not.toContain("definition");
  });
  it("closes Early Bird at 10s", () => {
    const round = createRound("CANDLE", "you", players, false, "", ["early"]);
    expect(canPlay(round, "early")).toBe(true);
    tick(round, 10);
    expect(canPlay(round, "early")).toBe(false);
  });
  it("deals only standalone timed clues with passive earnings", () => {
    expect(Object.keys(decrees)).toHaveLength(10);
    for (const decree of Object.values(decrees)) {
      expect(decree.seconds).toBeGreaterThan(0);
      expect(decree.rate).toBeGreaterThan(0);
    }
  });
  it("excludes the random clue from later discovery points", () => {
    const round = createRound("MEADOW", "you", players, false, "", ["random"]);
    tick(round, 45);
    playCard(round, "random");
    expect(round.randomIndex).toBeGreaterThan(0);
    guess(round, "leo", "MEADOW", valid);
    expect(round.awards["leo"]?.letters).toBe(50);
  });
  it("plays a random letter before the length is known without giving the length away", () => {
    const random = vi.spyOn(Math, "random");
    for (const roll of [0, 0.5, 0.999]) {
      random.mockReturnValue(roll);
      const round = createRound("CANDLE", "you", players, false, "", ["random"]);
      playCard(round, "random");
      expect(round.randomIndex).toBeGreaterThan(0);
      expect(round.randomIndex).toBeLessThan(5);
      expect(round.boards[0]!.lengthKnown).toBe(false);
    }
    const known = createRound("CANDLE", "you", players, false, "", ["random"]);
    tick(known, 45);
    playCard(known, "random");
    expect(known.randomIndex).toBe(5);
    random.mockRestore();
    expect(canPlay(createRound("OX", "you", players, false, "", ["random"]), "random")).toBe(false);
  });
  it("carries the selected prophecy into play and pays only at reveal", () => {
    const round = createRound("CANDLE", "you", players, false, "ava");
    expect(round.prophecy).toBe("ava");
    guess(round, "ava", "CANDLE", valid);
    expect(round.awards["you"]?.bonus).toBe(0);
    tick(round, 25);
    expect(round.awards["you"]?.bonus).toBe(15);
  });
  it("allows starting without a prophecy", () => {
    const round = createRound("OX", "you", players);
    guess(round, "leo", "OX", valid);
    tick(round, 10);
    expect(round.awards["you"]?.bonus).toBe(0);
  });
  it("does not repay reused evidence even during grace", () => {
    const round = createRound("CANDLE", "mia", players);
    tick(round, 2);
    guess(round, "ava", "CANDY", valid);
    for (const time of [3, 4]) {
      tick(round, time);
      guess(round, "you", "CANDY", valid, { text: "CAND", time: 1 });
    }
    expect(round.awards["you"]?.letters).toBe(15);
  });
  it("runs for two minutes, showing the last letter ten seconds before the end", () => {
    const round = createRound("CANDLE", "mia", players);
    tick(round, 109);
    expect([round.last, round.done]).toEqual([false, false]);
    tick(round, 110);
    expect([round.last, round.done]).toEqual([true, false]);
    tick(round, 120);
    expect(round.done).toBe(true);
  });
  it("withholds the last letter of a two-letter secret and blocks invalid input", () => {
    const round = createRound("OX", "mia", players);
    tick(round, 110);
    expect(round.last).toBe(false);
    expect(guess(round, "mia", "OX", valid)).toBeTruthy();
    expect(guess(round, "you", "OZQ", () => false)).toBeTruthy();
    expect(round.feed).toHaveLength(0);
  });
  it("freezes public score before winning letters and cancels incomplete decrees", () => {
    const round = createRound("CANDLE", "mia", players, false, "", ["vowels"]);
    tick(round, 33);
    playCard(round, "vowels");
    tick(round, 47);
    guess(round, "you", "CANDLE", valid);
    expect(round.frozenScores?.find((player) => player.id === "you")?.points).toBe(
      players.find((player) => player.id === "you")!.points,
    );
    tick(round, 60);
    expect(round.awards["mia"]?.bonus).toBe(0);
    expect(total(round.awards["you"]!)).toBe(160);
  });
  it("credits only pre-existing matching drafts once inside four seconds", () => {
    const round = createRound("BUTTERFLY", "mia", players);
    guess(round, "ava", "BUG", valid);
    tick(round, 2);
    guess(round, "leo", "BUTTON", valid);
    tick(round, 6);
    guess(round, "you", "BUTTER", valid, { text: "BUTT", time: 1 });
    expect(round.awards["you"]?.letters).toBe(30);
    tick(round, 8);
    guess(round, "you", "BUTTER", valid, { text: "BUTT", time: 1 });
    expect(round.awards["you"]?.letters).toBe(30);
  });
  it("offers distinct defined words and spelling corrections", () => {
    expect(Object.keys(definitions)).toHaveLength(900);
    for (const [word, definition] of Object.entries(definitions)) {
      expect(word).toMatch(/^[A-Z]+$/);
      expect(definition).toBeTruthy();
    }
    for (const level of levels.keys()) expect(new Set(draw(level, [])).size).toBe(3);
    expect(dictionary([]).suggest("CHAMPIAN")).toBe("CHAMPION");
  });
  it("catches up simulated players to the deadline", () => {
    const round = createRound("CANDLE", "you", players);
    advance(round, 100, dictionary(["castle", "candy"]));
    expect(round.done).toBe(true);
    expect(round.feed.length).toBeGreaterThan(0);
  });
  it("settles the CANDLE example once and keeps guesses private", () => {
    const round = createRound("CANDLE", "mia", players, false, "ava");
    guess(round, "ava", "CASTLE", valid);
    guess(round, "leo", "CANDY", valid);
    tick(round, 50);
    guess(round, "ava", "CANDLE", valid);
    tick(round, 52);
    guess(round, "you", "CANDLE", valid);
    tick(round, 55);
    guess(round, "leo", "CANDLE", valid);
    expect(round.boards[0]?.prefix).toBe("CAND");
    expect(JSON.stringify(round.feed)).not.toContain("CANDLE");
    tick(round, 60);
    tick(round, 120);
    expect(["ava", "you", "leo", "mia"].map((id) => total(round.awards[id]!))).toEqual([
      130, 80, 80, 65,
    ]);
  });
  it("separates houses and pays only their first solvers", () => {
    const round = createRound("CANDLE", "", players, ["ava", "leo"]);
    guess(round, "you", "CANDY", valid);
    expect(round.boards[1]?.prefix).toBe("C");
    tick(round, 113);
    guess(round, "jay", "CANDLE", valid);
    expect(round.deadline).toBe(120);
    guess(round, "mia", "CANDLE", valid);
    expect(round.awards["mia"]?.completion).toBe(0);
    tick(round, 120);
    expect(guess(round, "ava", "CANDLE", valid)).toBeTruthy();
  });
  it("routes reassigned players to their chosen house regardless of score order", () => {
    const round = createRound("CANDLE", "", [...players].reverse(), ["mia", "jay"]);
    guess(round, "jay", "CANDY", valid);
    guess(round, "ava", "CASTLE", valid);
    expect(round.boards.map((board) => board.prefix)).toEqual(["CAND", "CA"]);
    expect(round.feed.filter((entry) => entry.id).map((entry) => entry.side)).toEqual([0, 1]);
  });
  it("accumulates fractional survival earnings and pays a decree once", () => {
    const round = createRound("CANDLE", "you", players, false, "", ["vowels"]);
    tick(round, 33);
    playCard(round, "vowels");
    tick(round, 48);
    tick(round, 49);
    expect(total(round.awards["you"]!)).toBe(77);
  });
  it("stacks two strong decrees to three points per second until the first solve", () => {
    const round = createRound("CANDLE", "you", players, false, "", ["both", "last"]);
    playCard(round, "both");
    tick(round, 15);
    playCard(round, "last");
    tick(round, 25);
    guess(round, "ava", "CANDLE", valid);
    tick(round, 35);
    expect(round.awards["you"]?.survival).toBe(60);
    expect(round.awards["you"]?.bonus).toBe(55);
  });
});
