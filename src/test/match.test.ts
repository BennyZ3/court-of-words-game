import { beforeEach, describe, expect, it } from "vitest";
import { exportRooms, importRooms, roomCommand } from "../lib/court/rooms.server";
import { createRound, guess, houseEarnings, tick, type Round } from "../lib/court/engine";
import { earned, honourHelp, honours, record, type Tally } from "../lib/court/honours";
import { adapt } from "../lib/court/adaptive";
import { related } from "../lib/court/lookup";
import { collections } from "../lib/court/word-list";
import { definitions, draw, spoils } from "../lib/court/words";
import { colourGuess, players } from "../lib/court/sample";

let now = Date.now();
type Reply = ReturnType<typeof roomCommand>;
/** A court of scripted guests sharing one controllable clock. */
function court(size: number, settings: object = {}) {
  const host = roomCommand({ action: "create", name: "P0" }, now);
  const code = host.view.code;
  const seats: Reply[] = [host];
  const join = (name: string) => {
    seats.push(roomCommand({ action: "join", code, name }, now));
    return seats.length - 1;
  };
  for (let index = 1; index < size; index++) join(`P${index}`);
  const run = (index: number, action: string, data: object = {}) => {
    const { token } = seats[index]!;
    const turn = roomCommand({ action: "sync", code, token }, now).view.game?.turn ?? 0;
    return roomCommand({ action, code, token, turn, ...data }, now).view;
  };
  const id = (index: number) => seats[index]!.view.me;
  const everyone = Array.from({ length: size }, (_, index) => index);
  /** Moves time on with only these guests still connected. */
  const wait = (seconds: number, online = everyone) => {
    for (let step = 0; step < seconds; step++) {
      now += 1000;
      for (const index of online)
        roomCommand({ action: "sync", code, token: seats[index]!.token }, now);
    }
  };
  if (Object.keys(settings).length) run(0, "settings", settings);
  for (const index of everyone) run(index, "ready", { ready: true });
  return { code, run, id, join, wait, seats };
}
const active = (view: Reply["view"]) => {
  if (view.game?.phase !== "active") throw Error(`Expected play, got ${view.game?.phase}`);
  return view.game;
};
const reveal = (view: Reply["view"]) => {
  if (view.game?.phase !== "reveal") throw Error(`Expected reveal, got ${view.game?.phase}`);
  return view.game;
};
beforeEach(() => {
  now += 1000;
});

describe("People coming and going", () => {
  it("skips a Monarch who vanishes while choosing", () => {
    const { run, id, wait } = court(4);
    run(0, "start");
    wait(11, [1, 2, 3]);
    expect(run(1, "sync").game).toMatchObject({ phase: "selection", monarch: id(1) });
  });
  it("hands the crown on when the Monarch leaves, and keeps the match going", () => {
    const { run, id } = court(4);
    run(0, "start");
    run(0, "leave");
    const view = run(1, "sync");
    expect(view.host).toBe(id(1));
    expect(view.members).toHaveLength(3);
    expect(view.game).toMatchObject({ phase: "selection", monarch: id(1) });
    expect(() => run(0, "sync")).toThrow("seat has gone");
  });
  it("settles a round after a guesser leaves and one is removed", () => {
    const { run, id, wait } = court(5);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    run(1, "guess", { text: "CANDY" });
    run(1, "leave");
    expect(() => run(2, "remove", { player: id(3) })).toThrow("Host only");
    run(0, "remove", { player: id(3) });
    run(2, "guess", { text: "CANDLE" });
    wait(10, [0, 2, 4]);
    const game = reveal(run(2, "sync"));
    expect(game.results.find((player) => player.id === id(1))?.points).toBe(40);
    expect(game.names[id(1)]).toBe("P1");
    expect(run(0, "next").game).toMatchObject({ monarch: id(2) });
  });
  it("seats late arrivals as spectators, then deals them in", () => {
    const { run, join, wait, id } = court(4);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    const late = join("Late");
    expect(active(run(late, "sync"))).toMatchObject({ watching: true, solved: false });
    expect(JSON.stringify(run(late, "sync"))).not.toContain("CANDLE");
    expect(() => run(late, "guess", { text: "CANDLE" })).toThrow("Chat only");
    run(1, "guess", { text: "CANDLE" });
    wait(10, [0, 1, 2, 3, late]);
    run(0, "next");
    run(1, "lock", { text: "MEADOW" });
    run(late, "guess", { text: "MEADOW" });
    expect(active(run(late, "sync")).solved).toBe(true);
    expect(active(run(1, "sync")).first).toBe(id(late));
  });
  it("returns to the lobby when only one player remains", () => {
    const { run } = court(4);
    run(0, "start");
    for (const index of [1, 2, 3]) run(index, "leave");
    expect(run(0, "sync").game).toBeNull();
  });
});

describe("Every mode, shared", () => {
  it("offers each player the crown once per Royal Rotation, then ends", () => {
    const { run, wait } = court(4, { mode: "Royal Rotation", rounds: 1 });
    let view = run(0, "start");
    const crowned: string[] = [];
    const secrets = ["CANDLE", "MEADOW", "PUZZLE", "GARDEN"];
    for (let turn = 0; turn < 4; turn++) {
      const monarch = view.game!.monarch;
      crowned.push(monarch);
      const index = view.members.findIndex((member) => member.id === monarch);
      run(index, "lock", { text: secrets[turn] });
      wait(121);
      expect(reveal(run(0, "sync")).final).toBe(turn === 3);
      view = run(0, "next");
    }
    expect(new Set(crowned).size).toBe(4);
    expect(view.game).toBeNull();
  });
  it("forfeits a passed turn in Royal Rotation without giving anyone an extra one", () => {
    const { run, id } = court(4, { mode: "Royal Rotation", rounds: 1 });
    expect(run(0, "start").game).toMatchObject({ limit: 4 });
    run(0, "pass");
    expect(run(1, "sync").game).toMatchObject({ monarch: id(1), limit: 3 });
  });
  it("plays an odd number of rounds, starting from two by default", () => {
    const { run, wait } = court(4, { mode: "The Royal Oracle" });
    expect(run(0, "sync")).toMatchObject({ rounds: 2 });
    expect(run(0, "sync").roundChoices).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    run(0, "settings", { rounds: 3 });
    run(0, "start");
    for (const last of [false, false, true]) {
      wait(121);
      expect(reveal(run(0, "sync"))).toMatchObject({ limit: 3, final: last });
      run(0, "next");
    }
    expect(run(0, "sync").game).toBeNull();
  });
  it("lets everyone guess against the Royal Oracle at the chosen level", () => {
    const { run, wait } = court(4, { mode: "The Royal Oracle", level: 4 });
    const game = active(run(0, "start"));
    expect(game.monarch).toBe("");
    expect(game.secret).toBeUndefined();
    wait(121);
    const { answer } = reveal(run(0, "sync"));
    expect(collections[4]!.map(({ word }) => word)).toContain(answer);
  });
  it("suggests Challenging words unless the host picks another level", () => {
    const words = (level: number) => collections[level]!.map(({ word }) => word);
    const { run } = court(4);
    const hand = () => {
      const { game } = run(0, "sync");
      if (game?.phase !== "selection") throw Error("Expected selection");
      return game.options;
    };
    run(0, "start");
    expect(words(2)).toEqual(expect.arrayContaining(hand()));
    run(0, "reroll");
    expect(words(2)).toEqual(expect.arrayContaining(hand()));
    const easy = court(4, { mode: "Royal Rotation", level: 0 }).run(0, "start").game;
    expect(words(0)).toEqual(
      expect.arrayContaining(easy?.phase === "selection" ? easy.options : [""]),
    );
  });
  it("names the solver to everyone without showing the word", () => {
    const { run } = court(4);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    expect(active(run(1, "sync")).winner).toBe("");
    expect(active(run(1, "guess", { text: "CANDLE" }))).toMatchObject({
      winner: "P1",
      solved: true,
    });
    const other = active(run(2, "sync"));
    expect(other).toMatchObject({ winner: "P1", solved: false });
    expect(JSON.stringify(other)).not.toContain("CANDLE");
  });
  it("keeps each house's guesses, chat and scores from its rival", () => {
    const { run, id, wait } = court(5, { mode: "Rival Houses" });
    const start = run(0, "start");
    const house = (index: number) => start.members.find((m) => m.id === id(index))!.house;
    const mine = [0, 1, 2, 3, 4].filter((index) => house(index) === house(0));
    const rival = [0, 1, 2, 3, 4].find((index) => house(index) !== house(0))!;
    const secret = Object.keys(definitions).find((word) =>
      JSON.parse(exportRooms(now)).rooms.some(
        (room: { code: string; game?: { round: { secret: string } } }) =>
          room.code === start.code && room.game?.round.secret === word,
      ),
    )!;
    run(mine[1]!, "chat", { text: "psst our plan" });
    run(mine[1]!, "guess", { text: secret });
    const seen = active(run(rival, "sync"));
    expect(JSON.stringify(seen)).not.toContain("psst");
    expect(JSON.stringify(seen)).not.toContain(secret);
    expect(seen.first).toBe("house");
    expect(seen.winner).toBe("House Jade");
    expect(seen.scores.map((player) => player.id)).not.toContain(id(0));
    expect(JSON.stringify(seen.feed)).toContain("House Jade solved first");
    expect(JSON.stringify(run(mine[2]!, "sync").game)).toContain("psst");
    wait(10);
    const { houseScores } = reveal(run(0, "sync"));
    expect(houseScores![house(0)]).toBeGreaterThanOrEqual(100);
    expect(houseScores![house(rival)]).toBe(0);
  });
  it("needs someone in each house and lets the host arrange them", () => {
    const { run, id } = court(2, { mode: "Rival Houses" });
    expect(run(0, "sync").canStart).toBe(true);
    expect(run(0, "house", { player: id(1) }).canStart).toBe(false);
    expect(() => run(0, "start")).toThrow("Each house needs");
    expect(() => run(1, "shuffle")).toThrow("Host only");
    expect(run(0, "shuffle").canStart).toBe(true);
    expect(() => run(0, "settings", { houses: ["Jade", "Jade"] })).toThrow("different");
  });
  it("adds up each house's points without adjusting for its size", () => {
    const round = createRound("CANDLE", "", players.slice(0, 5), ["leo", "ava", "you"]);
    guess(round, "leo", "CANDY", () => true);
    guess(round, "mia", "CANDY", () => true);
    expect(houseEarnings(round)).toEqual([40, 40]);
    guess(round, "ava", "CANDLE", () => true);
    expect(houseEarnings(round)[0]).toBe(160);
  });
});

describe("Fair play", () => {
  it("credits a guess begun before a rival found its letters, and never shows drafts", () => {
    const { run, id, wait } = court(4);
    run(0, "start");
    run(0, "lock", { text: "BUTTERFLY" });
    run(3, "guess", { text: "BUG" });
    wait(2);
    run(1, "sync", { draft: "butt" });
    wait(1);
    run(2, "guess", { text: "BUTTON" });
    wait(1);
    run(1, "sync", { draft: "butte" });
    expect(exportRooms(now)).not.toMatch(/butte"/i);
    expect(JSON.stringify(run(0, "sync")).toUpperCase()).not.toContain('"BUTTE"');
    run(1, "guess", { text: "BUTTER" });
    const mine = () => active(run(1, "sync")).scores.find((player) => player.id === id(1))!.points;
    expect(mine()).toBe(30);
  });
  it("catches misspelt answers from people who know, without tipping off guessers", () => {
    for (const text of ["candel", "it's KANDLE", "c a n d l e", "c4ndl3", "eldnac"])
      expect(spoils(text, "CANDLE", true)).toBe(true);
    expect(spoils("I can handle this", "CANDLE", false)).toBe(false);
    expect(spoils("nice guess everyone", "CANDLE", true)).toBe(false);
    expect(spoils("candel", "CANDLE", false)).toBe(false);
    expect(spoils("a story", "STAR", true)).toBe(false);
    const { run } = court(4);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    expect(() => run(0, "chat", { text: "candel" })).toThrow("Keep the secret");
    expect(() => run(1, "chat", { text: "candel" })).not.toThrow();
  });
  it("mutes a player for everyone once enough people report them", () => {
    const { run, id, wait } = court(5);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    run(1, "report", { player: id(4) });
    expect(run(0, "sync").members[4]).toMatchObject({ reports: 1, silenced: false });
    expect(run(2, "sync").members[4]).toMatchObject({ reports: 0 });
    run(2, "report", { player: id(4) });
    expect(() => run(4, "chat", { text: "hello" })).toThrow("muted");
    run(2, "report", { player: id(4) });
    wait(1);
    expect(() => run(4, "chat", { text: "hello" })).not.toThrow();
  });
  it("gives the free length clue to the Monarch alone and suggests spellings", () => {
    const { run } = court(4);
    run(0, "start");
    expect(() => run(0, "lock", { text: "CHAMPIAN" })).toThrow("Did you mean CHAMPION");
    run(0, "lock", { text: "CANDLE" });
    expect(() => run(1, "length")).toThrow("Unavailable");
    expect(run(0, "length") && active(run(1, "sync")).tiles).toBe("C_____");
  });
});

describe("Words and saving", () => {
  it("shows guessers an early random letter in place, but nothing beyond it", () => {
    for (let tries = 0; tries < 200; tries++) {
      const { run } = court(4);
      run(0, "start");
      const { cards } = active(run(0, "lock", { text: "CANDLE" }));
      if (!cards.some(({ card }) => card === "random")) continue;
      run(0, "decree", { text: "random" });
      const { tiles, lengthKnown, feed } = active(run(1, "sync"));
      const spot = Number(/^Letter (\d+): /.exec(feed[0]!.text)![1]);
      expect(lengthKnown).toBe(false);
      expect(spot).toBeLessThan(6);
      expect(tiles).toBe(`C${"_".repeat(spot - 2)}${"CANDLE"[spot - 1]}`);
      run(0, "length");
      expect(active(run(1, "sync")).tiles).toHaveLength(6);
      return;
    }
    throw Error("Take a Chance was never dealt.");
  });
  it("offers plenty of distinct words a level, whose clues never contain them or a close relative", () => {
    const all = collections.flat();
    expect(collections.map((level) => level.length)).toEqual([200, 300, 200, 100, 100]);
    expect(new Set(all.map(({ word }) => word)).size).toBe(900);
    for (const { word, category, definition } of all) {
      expect(word).toMatch(/^[A-Z]{4,}$/);
      expect(`${category} ${definition}`.toUpperCase()).not.toContain(word);
      expect(related(`${category} ${definition}`, word), word).toBe(false);
    }
  });
  it("still deals three words once every one has been played", () => {
    expect(draw(0, Object.keys(definitions))).toHaveLength(3);
    const familiar = collections[0]!.map(({ word }) => word);
    expect(draw(0, familiar).some((word) => familiar.includes(word))).toBe(false);
  });
  it("carries a round through a restart, giving back the time lost", () => {
    const { run, code, seats } = court(4);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    run(1, "guess", { text: "CASTLE" });
    const before = active(run(1, "sync")).seconds;
    const saved = exportRooms(now).replaceAll(code, "ABCDEF");
    now += 3600000;
    importRooms(saved, now);
    const token = seats[1]!.token;
    const view = roomCommand({ action: "sync", code: "ABCDEF", token }, now).view;
    expect(active(view)).toMatchObject({ prefix: "CA", seconds: before });
  });
});

describe("Royal Honours", () => {
  const roster = players.slice(0, 5).map((player) => ({ ...player, points: 0 }));
  const [monarch, ava, leo, mia, jay] = roster.map((player) => player.id) as string[];
  const valid = () => true;
  const chat = (round: Round, id: string) =>
    round.feed.push({ id, text: "Ha!", kind: "chat", points: 0, side: 0 });
  /** One round in which everyone does something worth a mention. */
  function lively() {
    const round = createRound("CANDLE", monarch!, roster, false, leo!);
    guess(round, ava!, "CANDY", valid);
    guess(round, leo!, "CANDY", valid);
    guess(round, mia!, "CANDIDATES", valid);
    for (let index = 0; index < 3; index++) chat(round, jay!);
    tick(round, 8);
    guess(round, leo!, "CANDLE", valid);
    tick(round, 10);
    guess(round, mia!, "CANDLE", valid);
    tick(round, 20);
    const tally: Tally = { stats: {}, twins: {} };
    record(tally, round);
    return tally;
  }
  it("finds and describes all eleven", () => {
    const all = earned(lively());
    expect(all.map(({ title, players, detail }) => [title, players, detail])).toEqual([
      ["Trailblazer", [ava], "3 letters"],
      ["Wordsmith", [leo, mia], "1 solve"],
      ["Lightning Reflexes", [leo], "8 seconds"],
      ["Crown Keeper", [monarch], "23 crown points"],
      ["Royal Riddler", [monarch], "CANDLE, 8 seconds"],
      ["True Prophet", [monarch], "1 prophecy"],
      ["Power Behind the Throne", [ava], "3 letters"],
      ["Hot on Their Heels", [mia], "1 close chase"],
      ["Mind Twins", expect.arrayContaining([ava, leo]), "1 shared guess"],
      ["Sesquipedalian", [mia], "CANDIDATES"],
      ["Court Jester", [jay], "3 messages"],
    ]);
    expect(all.map(({ title }) => title)).toEqual(Object.keys(honourHelp));
  });
  it("shows six, always the main three, and spreads the rest around", () => {
    const tally = lively();
    for (let extra = 0; extra < 12; extra++) {
      tally.stats[ava!]!.guesses++;
      const shown = honours(tally);
      expect(shown).toEqual(honours(tally));
      expect(shown).toHaveLength(6);
      expect(shown.slice(0, 3).map(({ title }) => title)).toEqual([
        "Trailblazer",
        "Wordsmith",
        "Lightning Reflexes",
      ]);
      const winners = shown.flatMap(({ players }) => players);
      for (const { id } of roster) expect(winners).toContain(id);
    }
  });
  it("credits an unsolved word, and carries on matches saved before these existed", () => {
    const round = createRound("CANDLE", monarch!, roster);
    tick(round, 120);
    const old = { guesses: 1, discovered: 2, solves: 0, crown: 5, fastest: 0 };
    const tally = { stats: { [monarch!]: old }, twins: {} } as unknown as Tally;
    expect(honours(tally).map(({ title }) => title)).toContain("Crown Keeper");
    record(tally, round);
    expect(earned(tally)).toContainEqual({
      title: "Royal Riddler",
      players: [monarch],
      detail: "CANDLE, never solved",
    });
    expect(tally.stats[monarch!]).toMatchObject({ discovered: 2, chats: 0 });
  });
});

describe("Small courts", () => {
  it.each([2, 3])("finishes every mode with %i players", (size) => {
    for (const mode of ["Seize the Crown", "Royal Rotation", "The Royal Oracle", "Rival Houses"]) {
      const { run, wait, seats } = court(size, { mode });
      let view = run(0, "start");
      let rounds = 0;
      while (view.game && rounds < 10) {
        rounds++;
        const king = seats.findIndex((seat) => seat.view.me === view.game!.monarch);
        if (king >= 0) run(king, "lock", { text: ["CANDLE", "BUTTON", "GARDEN"][rounds - 1] });
        const solver = king === 0 ? 1 : 0;
        const letter = active(run(solver, "sync")).prefix;
        // The Oracle's word is unknown here, so those rounds run out of time.
        if (king >= 0) run(solver, "guess", { text: active(run(king, "sync")).secret });
        else expect(letter).toHaveLength(1);
        wait(king >= 0 ? 10 : 121);
        const seen = reveal(run(0, "sync"));
        expect(seen.results).toHaveLength(size);
        if (seen.final) expect(seen.honours).toBeDefined();
        view = run(0, "next");
      }
      expect(rounds).toBe(mode === "Royal Rotation" ? size : 2);
    }
  });
  it("swaps the crown between two players, without the wait or a free prophecy", () => {
    const { run, id, wait } = court(2);
    run(0, "start");
    run(0, "lock", { text: "CANDLE", prediction: id(1) });
    run(1, "guess", { text: "CANDLE" });
    wait(2);
    active(run(0, "sync"));
    wait(1);
    const seen = reveal(run(0, "sync"));
    expect(seen.prophecy).toBe("");
    expect(seen.awards[id(0)]!.bonus).toBe(0);
    expect(run(0, "next").game).toMatchObject({ turn: 2, monarch: id(1) });
  });
  it("keeps the last call and the prophecy with three", () => {
    const { run, id, wait } = court(3);
    run(0, "start");
    run(0, "lock", { text: "CANDLE", prediction: id(1) });
    run(1, "guess", { text: "CANDLE" });
    wait(9);
    active(run(0, "sync"));
    wait(1);
    expect(reveal(run(0, "sync")).awards[id(0)]!.bonus).toBe(15);
  });
});

describe("Bots in shared courts", () => {
  it("are added and removed by the host only, always ready, up to ten seats", () => {
    const { run, id } = court(2);
    expect(() => run(1, "bot")).toThrow("Host only");
    for (let index = 0; index < 8; index++) run(0, "bot");
    const view = run(0, "sync");
    expect(view.canStart).toBe(true);
    expect(view.members.filter((member) => member.bot)).toHaveLength(8);
    expect(new Set(view.members.map((member) => member.name)).size).toBe(10);
    expect(() => run(0, "bot")).toThrow("full");
    const bot = view.members.find((member) => member.bot)!;
    expect(() => run(1, "report", { player: bot.id })).toThrow("another player");
    expect(run(0, "remove", { player: bot.id }).members).toHaveLength(9);
    expect(run(0, "sync").host).toBe(id(0));
  });
  it("play every mode through with one person, wearing the crown in turn", () => {
    for (const mode of ["Seize the Crown", "Royal Rotation", "The Royal Oracle", "Rival Houses"]) {
      const { run, id, wait } = court(1, { mode });
      for (let index = 0; index < 3; index++) run(0, "bot");
      let view = run(0, "start");
      let rounds = 0;
      let guesses = 0;
      let botReigns = 0;
      while (view.game && rounds < 10) {
        rounds++;
        if (view.game.monarch === id(0))
          run(0, "lock", { text: ["CANDLE", "BUTTON", "GARDEN"][rounds - 1] });
        else if (view.game.monarch) {
          botReigns++;
          wait(3);
          expect(run(0, "sync").game).toMatchObject({ phase: "selection", options: [] });
          wait(1);
          expect(active(run(0, "sync")).secret).toBeUndefined();
        }
        wait(121);
        const seen = reveal(run(0, "sync"));
        for (const award of Object.values(seen.awards)) guesses += award.guesses;
        expect(seen.results).toHaveLength(4);
        view = run(0, "next");
      }
      expect(rounds).toBe(mode === "Royal Rotation" ? 4 : 2);
      if (mode === "Royal Rotation") expect(botReigns).toBe(3);
      expect(guesses).toBeGreaterThan(5);
      expect(view.members.filter((member) => member.ready)).toHaveLength(3);
      expect(run(0, "ready", { ready: true }).canStart).toBe(true);
    }
  });
  it("join a match under way, survive a restart and never guess for people", () => {
    const { code, run, id, wait } = court(2);
    run(0, "start");
    run(0, "lock", { text: "CANDLE" });
    const { members } = run(0, "bot");
    const bot = members.find((member) => member.bot)!.id;
    wait(20);
    const seen = active(run(0, "sync"));
    expect(seen.scores).toHaveLength(2);
    expect(seen.feed.filter((entry) => entry.kind === "guess")).toHaveLength(0);
    const saved = exportRooms(now, code);
    run(1, "leave");
    run(0, "leave");
    importRooms(saved, now);
    wait(11, [0]);
    expect(run(0, "sync").members.find((member) => member.id === bot)).toMatchObject({
      bot: true,
      connected: true,
    });
    expect(run(0, "sync").host).toBe(id(0));
  });
  it("never become host, and a court of only bots closes", () => {
    const { code, run, id } = court(2);
    run(0, "bot");
    expect(run(0, "sync").members).toHaveLength(3);
    run(0, "leave");
    expect(run(1, "sync").host).toBe(id(1));
    run(1, "leave");
    expect(() => roomCommand({ action: "join", code }, now)).toThrow("not found");
  });
});

describe("Colour clues", () => {
  const board = () =>
    createRound(
      "CANDLE",
      "",
      players.slice(0, 3),
      false,
      "",
      [],
      {},
      { colourClues: true },
    ) as Round;
  it("colours repeated letters only as often as the secret has them", () => {
    expect(colourGuess("CASTLE", "CANDLE")).toBe("ccaacc");
    expect(colourGuess("CELLED", "CANDLE")).toBe("cmmaam");
    expect(colourGuess("LLAMA", "CANDLE")).toBe("mamaa");
    expect(colourGuess("CANDLES", "CANDLE")).toBe("cccccca");
  });
  it("turns over letters in place anywhere, and joins them to the opening", () => {
    const round = board();
    expect(guess(round, "leo", "CASTLE", () => true)).toBe("");
    expect(round.boards[0]).toMatchObject({ prefix: "CA", placed: [1, 4, 5], fresh: [1, 4, 5] });
    expect(round.feed.at(-1)).toMatchObject({ points: 40, found: 3, marks: "ccaacc" });
    expect(guess(round, "ava", "CORN", () => true)).toContain("Start your guess with CA");
    guess(round, "ava", "CANDID", () => true);
    // N and D complete the word, so only sending it is left.
    expect(round.feed.at(-1)).toMatchObject({ found: 2, points: 20 });
    expect(round.boards[0]!.prefix).toBe("CANDLE");
    guess(round, "you", "CANDLE", () => true);
    expect(round.awards["you"]).toMatchObject({ completion: 100, letters: 0 });
  });
  it("leaves the usual rules alone when off", () => {
    const round = createRound("CANDLE", "", players.slice(0, 3));
    guess(round, "leo", "CASTLE", () => true);
    expect(round.boards[0]!.prefix).toBe("CA");
    expect(round.boards[0]!.placed).toBeUndefined();
    expect(round.feed.at(-1)!.marks).toBeUndefined();
    expect(round.feed.at(-1)!.points).toBe(10);
  });
  it("is the host's choice, and never sends hidden letters or the length", () => {
    const { run } = court(3);
    expect(() => run(1, "settings", { assists: { colourClues: true } })).toThrow("Host only");
    expect(run(0, "settings", { assists: { colourClues: true } }).assists.colourClues).toBe(true);
    run(0, "start");
    run(0, "lock", { text: "BUTTERFLY" });
    const seen = active(run(1, "guess", { text: "BETTER" }));
    // T and T, E and R sit in place: B _ T T E R, then an unknown amount more.
    expect(seen).toMatchObject({ prefix: "B", tiles: "B_TTER", lengthKnown: false });
    expect(seen.feed.at(-1)!.marks).toBe("cacccc");
    expect(JSON.stringify(run(2, "sync"))).not.toContain("BUTTERFLY");
    expect(active(run(2, "guess", { text: "BUTLER" }))).toMatchObject({ prefix: "BUTTER" });
  });
  it("keeps each house's letters to itself", () => {
    const { run } = court(2, { mode: "Rival Houses", assists: { colourClues: true } });
    run(0, "start");
    const first = active(run(0, "sync")).prefix;
    const word = collections
      .flat()
      .map((item) => item.word)
      .find((item) => item.startsWith(first))!;
    run(0, "guess", { text: word });
    const mine = active(run(0, "sync"));
    const theirs = active(run(1, "sync"));
    expect(theirs.tiles).toBe(first);
    expect(theirs.feed.filter((entry) => entry.kind === "guess")).toHaveLength(0);
    if (!mine.first) expect(theirs.rivalLetters).toBe(mine.tiles.replaceAll("_", "").length);
  });
  it("plays through with bots in every mode", () => {
    for (const mode of ["Seize the Crown", "Royal Rotation", "The Royal Oracle", "Rival Houses"]) {
      const { run, id, wait } = court(1, { mode, assists: { colourClues: true } });
      for (let index = 0; index < 3; index++) run(0, "bot");
      let view = run(0, "start");
      let marked = 0;
      while (view.game) {
        if (view.game.monarch === id(0))
          run(0, "lock", { text: `${["CANDLE", "BUTTON"][view.game.turn % 2]}` });
        else if (view.game.monarch) wait(4);
        for (let step = 0; step < 125; step += 5) {
          wait(5);
          const { game } = run(0, "sync");
          if (game?.phase === "active")
            marked += game.feed.filter((entry) => entry.marks?.length === entry.text.length).length;
        }
        reveal(run(0, "sync"));
        view = run(0, "next");
      }
      expect(marked).toBeGreaterThan(0);
    }
  });
});

describe("Guesser assistance", () => {
  const play = (assists: object, word = "BUTTERFLY", size = 3) => {
    const all = court(size, { assists });
    all.run(0, "start");
    all.run(0, "lock", { text: word });
    return all;
  };
  it("needs colour clues for the tracker and for guessing any word", () => {
    const { run } = play({ tracker: true, anyWord: true });
    expect(active(run(1, "sync"))).toMatchObject({ notes: null, anyWord: false });
    expect(() => run(1, "guess", { text: "CASTLE" })).toThrow("Start your guess with B");
  });
  it("remembers choices one at a time", () => {
    const { run } = court(2);
    run(0, "settings", { assists: { tracker: true } });
    run(0, "settings", { assists: { colourClues: true } });
    const { assists } = run(0, "settings", { assists: { nudge: true, tracker: false } });
    expect(assists).toEqual({ tracker: false, colourClues: true, nudge: true });
  });
  it("tracks letters still to place and letters ruled out", () => {
    const { run, wait } = play({ colourClues: true, tracker: true });
    const seen = active(run(1, "guess", { text: "BLUEBERRY" }));
    // One B and one R are certain; the spare B, E and R marks rule nothing out.
    expect(seen.notes).toEqual({ misplaced: ["E", "L", "R", "U"], absent: [] });
    wait(1);
    expect(active(run(2, "guess", { text: "BUTCHER" })).notes).toEqual({
      misplaced: ["E", "L", "R"],
      absent: ["C", "H"],
    });
  });
  it("accepts any opening with colour clues, and still finds letters in place", () => {
    const { run } = play({ colourClues: true, anyWord: true });
    const seen = active(run(1, "guess", { text: "MUTTER" }));
    expect(seen).toMatchObject({ prefix: "BUTTER", lengthKnown: false });
    expect(seen.feed.at(-1)).toMatchObject({ marks: "accccc", points: 60 });
    expect(() => run(2, "guess", { text: "XQZVB" })).toThrow("not recognised");
  });
  it("turns over a letter after 25 quiet seconds, for no points, never the whole word", () => {
    const { run, wait, id } = play({ rescue: true }, "CANDLE");
    wait(20);
    run(1, "guess", { text: "CAR" });
    wait(24);
    expect(active(run(1, "sync")).prefix).toBe("CA");
    wait(1);
    const seen = active(run(1, "sync"));
    expect(seen.prefix).toBe("CAN");
    expect(seen.feed.at(-1)!.text).toContain("N");
    expect(seen.scores.find((player) => player.id === id(1))!.points).toBe(10);
    wait(73);
    expect(active(run(1, "sync")).tiles).toContain("_");
  });
  it("rescues each house on its own", () => {
    const { run, wait } = court(2, { mode: "Rival Houses", assists: { rescue: true } });
    run(0, "start");
    wait(26);
    for (const index of [0, 1]) {
      const seen = active(run(index, "sync"));
      expect(seen.prefix).toHaveLength(2);
      expect(seen.rivalLetters).toBe(2);
      expect(seen.feed.filter((entry) => entry.text.startsWith("Stuck"))).toHaveLength(1);
    }
  });
  it("shows the category from the start instead of dealing its decree", () => {
    for (let index = 0; index < 8; index++) {
      const { run } = play({ category: true }, "CANDLE");
      expect(active(run(1, "sync")).category).toBeTruthy();
      expect(active(run(0, "sync")).cards.map(({ card }) => card)).not.toContain("category");
    }
    expect(active(play({}, "CANDLE").run(1, "sync")).category).toBe("");
  });
  it("tells only the guesser when they are a letter away", () => {
    const { run, wait } = play({ nudge: true }, "CANDLE");
    expect(active(run(1, "guess", { text: "CANDLED" })).near).toBe(true);
    expect(active(run(2, "sync")).near).toBe(false);
    wait(1);
    expect(active(run(1, "guess", { text: "CANDLESTICK" })).near).toBe(false);
    expect(active(play({}, "CANDLE").run(1, "guess", { text: "CANDLED" })).near).toBe(false);
  });
  it("keeps the old colour clue setting of saved courts", () => {
    const { code, run } = play({}, "CANDLE");
    const saved = JSON.parse(exportRooms(now, code));
    delete saved.rooms[0].assists;
    delete saved.rooms[0].game.round.assists;
    saved.rooms[0].colourClues = saved.rooms[0].game.round.colourClues = true;
    for (const index of [2, 1, 0]) run(index, "leave");
    importRooms(JSON.stringify(saved), now);
    expect(run(0, "sync").assists).toEqual({ colourClues: true });
    expect(active(run(1, "guess", { text: "CASTLE" })).feed.at(-1)!.marks).toBe("ccaacc");
  });
  it("plays through with bots and everything on", () => {
    const every = Object.fromEntries(
      ["colourClues", "tracker", "anyWord", "rescue", "category", "nudge"].map((name) => [
        name,
        true,
      ]),
    );
    for (const mode of ["Seize the Crown", "Royal Rotation", "The Royal Oracle", "Rival Houses"]) {
      const { run, id, wait } = court(1, { mode, assists: every });
      for (let index = 0; index < 3; index++) run(0, "bot");
      let view = run(0, "start");
      while (view.game) {
        if (view.game.monarch === id(0))
          run(0, "lock", { text: ["CANDLE", "BUTTON"][view.game.turn % 2] });
        wait(130);
        reveal(run(0, "sync"));
        view = run(0, "next");
      }
      expect(view.canStart).toBe(false);
    }
  });
});

describe("Words seen before", () => {
  it("come up far less often, but still can", () => {
    const familiar = collections[0]!.map(({ word }) => word);
    const seen = familiar.slice(0, 100);
    let repeats = 0;
    for (let index = 0; index < 1000; index++)
      repeats += draw(0, [], seen).filter((word) => seen.includes(word)).length;
    // Evenly drawn it would be about 1500 of 3000; a tenth as likely makes it about 275.
    expect(repeats).toBeGreaterThan(100);
    expect(repeats).toBeLessThan(500);
    expect(draw(0, [], familiar)).toHaveLength(3);
  });
  it("are gathered from everyone who joins, ignoring anything unknown", () => {
    const host = roomCommand({ action: "create", name: "A", seen: ["CANDLE", "NOTAWORD"] }, now);
    const { code } = host.view;
    roomCommand({ action: "join", code, name: "B", seen: ["CANDLE", "MEADOW"] }, now);
    expect(JSON.parse(exportRooms(now, code)).rooms[0].seen).toEqual(["CANDLE", "MEADOW"]);
  });
});

describe("Adaptive difficulty", () => {
  const secretOf = (code: string) =>
    JSON.parse(exportRooms(now, code)).rooms[0].game.round.secret as string;
  const levelOf = (word: string) =>
    collections.findIndex((level) => level.some((item) => item.word === word));
  const begin = (settings: object = {}, size = 2) => {
    const all = court(size, {
      mode: "The Royal Oracle",
      level: 1,
      rounds: 6,
      adaptive: true,
      ...settings,
    });
    all.run(0, "start");
    const solve = () => all.run(0, "guess", { text: secretOf(all.code) });
    const finish = () => reveal(all.run(0, "sync"));
    const next = () => {
      all.run(0, "next");
      return levelOf(secretOf(all.code));
    };
    return { ...all, solve, finish, next };
  };
  it("steps up after a comfortable solve and says so", () => {
    for (const mode of ["The Royal Oracle", "Rival Houses"]) {
      const { run, solve, wait, finish, next } = begin({ mode });
      expect(active(run(0, "sync")).feed[0]!.text).toBe("Difficulty: Curious · +10% points");
      wait(20);
      solve();
      wait(12);
      expect(finish().shift).toBe("Stepping up to Challenging: solved with time to spare.");
      expect(next()).toBe(2);
    }
  });
  it("stays put after a late solve", () => {
    const { solve, wait, finish, next } = begin();
    wait(95);
    solve();
    wait(12);
    expect(finish().shift).toContain("Staying on Curious: solved, but only just");
    expect(next()).toBe(1);
  });
  it("steps down when nobody solves it, and stops at the easiest level", () => {
    const { wait, finish, next } = begin();
    wait(121);
    expect(finish().shift).toBe("Stepping down to Familiar: nobody solved it.");
    expect(next()).toBe(0);
    wait(121);
    expect(finish().shift).toContain("Staying on Familiar");
    expect(next()).toBe(0);
  });
  it("weighs near misses, and discounts letters nobody earned", () => {
    const roster = players.slice(0, 2).map((player) => ({ ...player, points: 0 }));
    const play = (word: string, assists = {}) => {
      const round = createRound("CANDLE", "", roster, false, "", [], {}, assists);
      expect(guess(round, roster[0]!.id, word, () => true)).toBe("");
      tick(round, 121);
      return adapt(1, round, () => false).level;
    };
    expect(play("CANDLY")).toBe(1);
    expect(play("CANDY")).toBe(0);
    expect(play("CAT")).toBe(0);
    expect(play("CAT", { rescue: true })).toBe(0);
  });
  it("never steps up for a bot, and steps down if people had long enough", () => {
    const after = (seconds: number) => {
      const roster = players.slice(0, 2).map((player) => ({ ...player, points: 0 }));
      const round = createRound("CANDLE", "", roster);
      tick(round, seconds);
      expect(guess(round, roster[1]!.id, "CANDLE", () => true)).toBe("");
      tick(round, 121);
      return adapt(1, round, (id) => id === roster[1]!.id).level;
    };
    expect(after(20)).toBe(1);
    expect(after(95)).toBe(0);
  });
  it("leaves the level alone when off, or when players choose the words", () => {
    const { solve, wait, finish, next } = begin({ adaptive: false });
    solve();
    wait(12);
    expect(finish().shift).toBeUndefined();
    expect(next()).toBe(1);
    const crowned = court(2, { mode: "Seize the Crown", adaptive: true });
    crowned.run(0, "start");
    expect(JSON.parse(exportRooms(now, crowned.code)).rooms[0].game.level).toBeUndefined();
  });
});

describe("Harder words", () => {
  const roster = players.slice(0, 3).map((player) => ({ ...player, points: 0 }));
  const [ann, ben, cat] = roster.map(({ id }) => id) as [string, string, string];
  /** One player finds a letter and solves; another solves within three seconds. */
  const play = (word: string, monarch = "") => {
    const round = createRound(word, monarch, roster);
    expect(guess(round, ann, word.slice(0, 2), () => true)).toBe("");
    tick(round, 2);
    guess(round, ann, word, () => true);
    tick(round, 4);
    guess(round, ben, word, () => true);
    return round;
  };
  it("pay 10% more a level when the game picks them", () => {
    const expected = [
      ["CANDLE", 100, 80],
      ["GLACIER", 110, 88],
      ["PARADOX", 120, 96],
      ["PETRICHOR", 130, 104],
      ["SUSURRUS", 140, 112],
    ] as const;
    for (const [word, first, second] of expected) {
      const { awards, extra } = play(word);
      expect([awards[ann]!.completion, awards[ben]!.completion]).toEqual([first, second]);
      const found = 10 + (word.length - 2) * 10 + 10;
      expect(awards[ann]!.letters).toBe(Math.round((found * (100 + extra!)) / 100));
    }
  });
  it("pay the usual points when a Monarch picks them", () => {
    const round = play("SUSURRUS", cat);
    expect(round.awards[ann]!.completion).toBe(100);
    expect(round.feed.some(({ text }) => text.startsWith("Difficulty"))).toBe(false);
  });
  it("keep the old points in rounds saved before the change", () => {
    const round = createRound("SUSURRUS", "", roster);
    delete (round as { extra?: number | undefined }).extra;
    guess(round, ann, "SUSURRUS", () => true);
    expect(round.awards[ann]!.completion).toBe(100);
  });
});
