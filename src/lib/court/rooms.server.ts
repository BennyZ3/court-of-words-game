import { z } from "zod";
import type { Player } from "./sample";
import { inviteOrigins } from "./lan.server";
import { categories, lookUp, type Found } from "./lookup";
import { offensive } from "./language.server";
import entries from "an-array-of-english-words/index.json";
import {
  dictionary,
  draw,
  deal,
  defaultLevel,
  definitions,
  levels,
  shuffle,
  spoils,
} from "./words";
import {
  createRound,
  guess,
  standings,
  tick,
  selectionSeconds,
  decrees,
  houses,
  houseEarnings,
  modes,
  playCard,
  canPlay,
  side,
  type Card,
  type DraftEvidence,
  type Round,
} from "./engine";
// Built on first use: Cloudflare allows little work while a script loads.
let lexicon: ReturnType<typeof dictionary> | undefined;
const words = () => (lexicon ??= dictionary(entries));

const command = z.object({
  action: z.enum([
    "create",
    "join",
    "sync",
    "ready",
    "leave",
    "remove",
    "report",
    "settings",
    "house",
    "shuffle",
    "start",
    "lock",
    "pass",
    "guess",
    "chat",
    "next",
    "decree",
    "length",
    "reroll",
    "lookup",
  ]),
  /** The Monarch's own choice of category for a typed-in word. Empty means none. */
  category: z.string().max(40).optional(),
  text: z.string().trim().max(256).default(""),
  prediction: z.string().max(64).default(""),
  player: z.string().max(64).default(""),
  turn: z.number().int().default(0),
  code: z.string().trim().toUpperCase().max(8).default(""),
  token: z.string().max(64).default(""),
  name: z.string().trim().min(1).max(24).default("Guest"),
  colour: z.enum(["gold", "mint", "lilac", "coral", "blue", "pink"]).default("gold"),
  shape: z.enum(["arch", "circle", "square"]).default("arch"),
  ready: z.boolean().default(false),
  mode: z.enum(modes).optional(),
  rounds: z.number().int().min(1).max(12).optional(),
  level: z
    .number()
    .int()
    .min(0)
    .max(levels.length - 1)
    .optional(),
  bypass: z.boolean().optional(),
  houses: z.array(z.string()).length(2).optional(),
  /** A guess still being typed. Only ever used to time-stamp it, never shown or saved. */
  draft: z.string().max(64).optional(),
});
type Mode = (typeof modes)[number];
type Seat = Player & {
  seen: number;
  ready: boolean;
  house: number;
  /** Seats that reported this player's chat. */
  reports: string[];
};
type Stats = {
  guesses: number;
  discovered: number;
  solves: number;
  crown: number;
  fastest: number;
};
type Game = {
  turn: number;
  monarch: string;
  reign: number;
  passed: string[];
  options: string[];
  started: number;
  round: Round | null;
  deck: Card[];
  /** Clues found this turn for words the Monarch typed in. Private until played. */
  lookups?: Record<string, Found>;
  /** Royal Rotation: the crowns still to be offered. */
  queue: string[];
  /** Everyone who has played, so people who leave keep their name in the results. */
  names: Record<string, string>;
  stats: Record<string, Stats>;
  /** How often two players made the same guess, keyed by both ids. */
  twins: Record<string, number>;
  houseScores: number[];
};
type Room = {
  code: string;
  host: string;
  seats: Map<string, Seat>;
  updated: number;
  mode: Mode;
  rounds: number;
  level: number;
  bypass: boolean;
  houses: string[];
  /** Secrets already played, kept across rematches. */
  used: string[];
  game?: Game;
};
/** The room or seat no longer exists, so retrying cannot help. */
class GoneError extends Error {}
const rooms = new Map<string, Room>();
/** Private typing evidence by seat id. Kept out of rooms so it can never be saved or sent. */
const drafts = new Map<string, DraftEvidence>();
const lifetime = 86400000;
const maxRooms = 500;
const away = 10000;

const roundChoices = (mode: Mode) => (mode === "Royal Rotation" ? [1, 2, 3] : [2, 4, 6, 8, 10, 12]);
const oracleOnly = (room: Room) => room.mode === "The Royal Oracle" || room.mode === "Rival Houses";
const present = (seat: Seat | undefined, now: number) => !!seat && now - seat.seen < away;
const seatOf = (room: Room, id: string) => [...room.seats.values()].find((seat) => seat.id === id);

function offer(room: Room) {
  const options = draw(room.level, room.used);
  // Every word has been played: start the list again rather than refuse the hand just dealt.
  if (options.some((word) => room.used.includes(word))) room.used = [];
  return options;
}
/** Opens the next turn. With no Monarch, the Royal Oracle sets the word at once. */
function open(room: Room, game: Game, monarch: string, now: number) {
  game.turn++;
  game.reign = game.monarch === monarch ? game.reign + 1 : 1;
  game.monarch = monarch;
  game.passed = [];
  game.options = offer(room);
  game.lookups = {};
  game.started = now;
  game.round = null;
  game.deck = shuffle(Object.keys(decrees) as Card[]);
  if (!monarch) lock(room, game, game.options[0]!, now);
}
function fromQueue(room: Room, game: Game, now: number) {
  const index = game.queue.findIndex((id) => present(seatOf(room, id), now));
  if (index >= 0) return game.queue.splice(index, 1)[0]!;
  game.queue.shift();
  return "";
}
function successor(room: Room, game: Game, round: Round, now: number) {
  if (oracleOnly(room)) return "";
  if (room.mode === "Royal Rotation") return fromQueue(room, game, now);
  const next = round.first || game.monarch;
  if (present(seatOf(room, next), now) && !(next === game.monarch && game.reign >= 3)) return next;
  return (
    [...room.seats.values()].find((seat) => seat.id !== game.monarch && present(seat, now))?.id ??
    ""
  );
}
/** The Monarch passed, left or vanished before choosing: offer the crown to someone else. */
function passCrown(room: Room, game: Game, now: number) {
  game.passed.push(game.monarch);
  game.monarch =
    room.mode === "Royal Rotation"
      ? game.queue.length
        ? fromQueue(room, game, now)
        : ""
      : ([...room.seats.values()].find(
          (seat) => !game.passed.includes(seat.id) && present(seat, now),
        )?.id ?? "");
  game.reign = 1;
  game.started = now;
  game.lookups = {};
  game.options = offer(room);
  if (!game.monarch) lock(room, game, game.options[0]!, now);
}
function lock(
  room: Room,
  game: Game,
  word: string,
  now: number,
  prediction = "",
  category?: string,
) {
  const seats = [...room.seats.values()];
  const roster = seats.map(({ id, name, shape, colour, points }) => ({
    id,
    name,
    shape,
    colour,
    points,
  }));
  for (const seat of seats) game.names[seat.id] = seat.name;
  const { cards, clues } = deal(game.deck, word, {
    ...game.lookups?.[word],
    ...(category !== undefined && { category: categories.includes(category) ? category : "" }),
  });
  const first =
    room.mode === "Rival Houses" && seats.filter((seat) => seat.house === 0).map((seat) => seat.id);
  game.round = createRound(word, game.monarch, roster, first, prediction, cards, clues);
  game.round.houseNames = room.houses.map((house) => `House ${house}`);
  room.used.push(word);
  game.started = now;
}
/** Words already asked for this turn, so each is looked up once. */
const searching = new WeakMap<object, Set<string>>();
/** Starts looking up a typed-in word; the answer arrives with a later sync. */
function findClues(game: Game, word: string) {
  const found = (game.lookups ??= {});
  const busy = searching.get(found) ?? new Set();
  searching.set(found, busy);
  if (found[word] || busy.has(word) || busy.size >= 30) return;
  busy.add(word);
  // Only dictionary words leave the server, so names and inside jokes stay private.
  if (!words().valid(word) || offensive(word)) found[word] = {};
  else
    void lookUp(word, offensive).then((result) => {
      found[word] = result;
    });
}
/** Guesses more than one person made in a round, with who made them. */
function sharedGuesses(round: Round) {
  const by = new Map<string, Set<string>>();
  for (const { kind, text, id } of round.feed)
    if (kind === "guess") by.set(text, (by.get(text) ?? new Set()).add(id));
  return [...by]
    .filter(([, ids]) => ids.size > 1)
    .map(([text, ids]) => ({ text, players: [...ids] }));
}
function settle(room: Room, game: Game, round: Round) {
  for (const { id, points } of standings(round)) {
    const seat = seatOf(room, id);
    if (seat) seat.points = points;
    drafts.delete(id);
    const award = round.awards[id]!;
    const stats = (game.stats[id] ??= {
      guesses: 0,
      discovered: 0,
      solves: 0,
      crown: 0,
      fastest: 0,
    });
    stats.guesses += award.guesses;
    stats.discovered += award.discovered;
    stats.crown += award.survival + award.bonus;
    if (award.solvedAt !== null) {
      stats.solves++;
      const seconds = Math.max(1, Math.round(award.solvedAt));
      stats.fastest = stats.fastest ? Math.min(stats.fastest, seconds) : seconds;
    }
  }
  if (round.teams)
    houseEarnings(round).forEach((points, team) => (game.houseScores[team]! += points));
  for (const { players } of sharedGuesses(round))
    players.forEach((left, index) => {
      for (const right of players.slice(index + 1)) {
        const key = [left, right].sort().join(" ");
        game.twins[key] = (game.twins[key] ?? 0) + 1;
      }
    });
}
function advanceClock(room: Room, now: number) {
  const game = room.game;
  if (!game) return;
  const expiry = game.started + selectionSeconds * 1000;
  if (!game.round && now >= expiry) lock(room, game, shuffle(game.options)[0]!, expiry);
  else if (!game.round && !present(seatOf(room, game.monarch), now)) passCrown(room, game, now);
  if (game.round && !game.round.done) {
    tick(game.round, (now - game.started) / 1000);
    if (game.round.done) settle(room, game, game.round);
  }
}
const limit = (room: Room, game: Game) =>
  room.mode === "Royal Rotation" ? game.turn + game.queue.length : room.rounds;
function isFinal(room: Room, game: Game) {
  const seats = [...room.seats.values()];
  return (
    game.turn >= limit(room, game) ||
    seats.length < 2 ||
    (room.mode === "Rival Houses" &&
      [0, 1].some((house) => !seats.some((seat) => seat.house === house)))
  );
}
function honours(game: Game) {
  const best = (title: string, pick: (stats: Stats) => number, unit: string, lowest = false) => {
    const scores = Object.entries(game.stats)
      .map(([id, stats]) => ({ id, value: pick(stats) }))
      .filter((entry) => entry.value > 0);
    if (!scores.length) return [];
    const values = scores.map((entry) => entry.value);
    const top = lowest ? Math.min(...values) : Math.max(...values);
    return [
      {
        title,
        players: scores.filter((entry) => entry.value === top).map((entry) => entry.id),
        detail: `${top} ${unit}${top === 1 ? "" : "s"}`,
      },
    ];
  };
  const pairs = Object.entries(game.twins).sort((left, right) => right[1] - left[1]);
  return [
    ...best("Trailblazer", (stats) => stats.discovered, "letter"),
    ...best("Wordsmith", (stats) => stats.solves, "solve"),
    ...best("Lightning Reflexes", (stats) => stats.fastest, "second", true),
    ...best("Crown Keeper", (stats) => stats.crown, "crown point"),
    ...pairs.slice(0, 1).map(([key, count]) => ({
      title: "Mind Twins",
      players: key.split(" "),
      detail: `${count} shared guess${count === 1 ? "" : "es"}`,
    })),
  ];
}
function gameView(room: Room, seat: Seat, now: number) {
  const game = room.game;
  if (!game) return null;
  const { turn, monarch, round, names } = game;
  const mine = monarch === seat.id;
  const shared = { turn, monarch, names, limit: limit(room, game), final: isFinal(room, game) };
  if (!round)
    return {
      ...shared,
      phase: "selection" as const,
      seconds: Math.max(0, Math.ceil(selectionSeconds - (now - game.started) / 1000)),
      options: mine ? game.options : [],
      deck: mine ? game.deck : [],
      lookups: mine ? (game.lookups ?? {}) : {},
    };
  if (round.done)
    return {
      ...shared,
      phase: "reveal" as const,
      answer: round.secret,
      definition:
        definitions[round.secret] ?? game.lookups?.[round.secret]?.definition ?? "Custom word",
      first: round.first,
      solvedAt: round.first ? Math.floor(round.awards[round.first]!.solvedAt!) : 0,
      prophecy: round.prophecy,
      awards: round.awards,
      results: standings(round).map((player) => ({ ...player, house: side(round, player.id) })),
      matches: sharedGuesses(round),
      houseScores: round.teams ? game.houseScores : null,
      honours: shared.final ? honours(game) : [],
      stats: shared.final ? game.stats[seat.id] : undefined,
    };
  const watching = !round.awards[seat.id];
  const team = round.teams ? seat.house : 0;
  const board = round.boards[team]!;
  const scores = round.frozenScores ?? standings(round);
  return {
    ...shared,
    phase: "active" as const,
    seconds: Math.ceil(round.deadline - round.elapsed),
    // In Rival Houses the feed names the winning house, never the person.
    first: round.first ? (round.teams ? "house" : round.first) : "",
    /** Who to congratulate: everyone already sees this name in the feed. */
    winner: !round.first
      ? ""
      : round.teams
        ? round.houseNames[side(round, round.first)]!
        : (names[round.first] ?? ""),
    prefix: board.prefix,
    tiles: Array.from(
      // Before the length is known, nothing past the furthest revealed letter may leave the server.
      board.lengthKnown
        ? round.secret
        : round.secret.slice(0, Math.max(board.prefix.length, round.randomIndex + 1)),
      (letter, index) =>
        index < board.prefix.length ||
        index === round.randomIndex ||
        (round.last && index === round.secret.length - 1)
          ? letter
          : "_",
    ).join(""),
    secret: mine ? round.secret : undefined,
    watching,
    solved: !watching && round.awards[seat.id]!.solvedAt !== null,
    lengthKnown: board.lengthKnown,
    cards: mine
      ? round.cards.map((card) => ({
          card,
          enabled: canPlay(round, card),
          used: round.used.includes(card),
        }))
      : [],
    active: round.active
      ? { card: round.active.card, seconds: Math.ceil(round.active.end - round.elapsed) }
      : null,
    vowels: round.vowels ? (round.secret.match(/[AEIOU]/g)?.length ?? 0) : null,
    feed: round.feed
      .map((entry, key) => ({ ...entry, key }))
      .filter((entry) => !round.teams || entry.side === team || entry.side === -1)
      .slice(-60),
    scores: scores.filter((player) => !round.teams || side(round, player.id) === team),
    rivalLetters: round.teams ? round.boards[1 - team]!.prefix.length : null,
  };
}
function dropSeat(room: Room, key: string, now: number) {
  const seat = room.seats.get(key);
  if (!seat) return;
  room.seats.delete(key);
  drafts.delete(seat.id);
  if (!room.seats.size) {
    rooms.delete(room.code);
    return;
  }
  for (const other of room.seats.values())
    other.reports = other.reports.filter((id) => id !== seat.id);
  if (room.host === seat.id)
    room.host = ([...room.seats.values()].find((other) => present(other, now)) ??
      [...room.seats.values()][0]!)!.id;
  const game = room.game;
  if (!game) return;
  game.queue = game.queue.filter((id) => id !== seat.id);
  if (room.seats.size < 2) endMatch(room);
  else if (!game.round && game.monarch === seat.id) passCrown(room, game, now);
}
function endMatch(room: Room) {
  delete room.game;
  for (const seat of room.seats.values()) {
    seat.ready = false;
    drafts.delete(seat.id);
  }
}
function maintain(room: Room, now: number) {
  if (now - room.updated >= lifetime) {
    for (const seat of room.seats.values()) drafts.delete(seat.id);
    rooms.delete(room.code);
    return;
  }
  advanceClock(room, now);
  const seats = [...room.seats.values()];
  const host = seats.find((seat) => seat.id === room.host);
  if (!host || now - host.seen >= 30000)
    room.host = seats.find((seat) => present(seat, now))?.id ?? seats[0]!.id;
}
/** Two or more players, and at least half of the others, silence a reported player's chat. */
const silenced = (room: Room, seat: Seat) =>
  seat.reports.length >= Math.max(2, Math.ceil((room.seats.size - 1) / 2));
function snapshot(room: Room, seat: Seat, now: number) {
  const hosting = seat.id === room.host;
  const members = [...room.seats.values()].map((member) => ({
    id: member.id,
    name: member.name,
    colour: member.colour,
    shape: member.shape,
    points: member.points,
    ready: member.ready,
    house: member.house,
    connected: present(member, now),
    silenced: silenced(room, member),
    reported: member.reports.includes(seat.id),
    reports: hosting ? member.reports.length : 0,
  }));
  const balanced =
    room.mode !== "Rival Houses" ||
    [0, 1].every((house) => members.filter((member) => member.house === house).length >= 2);
  return {
    code: room.code,
    host: room.host,
    me: seat.id,
    mode: room.mode,
    rounds: room.rounds,
    roundChoices: roundChoices(room.mode),
    level: room.level,
    bypass: room.bypass,
    houses: room.houses,
    members,
    game: gameView(room, seat, now),
    canStart:
      members.length >= 4 &&
      balanced &&
      members.every((member) => member.connected && member.ready),
  };
}
export type RoomView = ReturnType<typeof snapshot>;
/** Remembers when a guess was begun, so a rival's discovery mid-word is not wholly lost to it. */
function noteDraft(room: Room, seat: Seat, draft: string) {
  const round = room.game?.round;
  if (!round || round.done || round.first || !round.awards[seat.id]) return;
  const text = draft.trim().toUpperCase();
  const known = drafts.get(seat.id);
  const team = side(round, seat.id);
  if (!text || !text.startsWith(round.secret[0]!)) {
    drafts.delete(seat.id);
    return;
  }
  const waiting =
    known &&
    round.discoveries.some(
      (item) =>
        item.by !== seat.id &&
        item.side === team &&
        item.time > known.time &&
        round.elapsed - item.time <= 4 &&
        known.text.startsWith(item.prefix),
    );
  if (!waiting && known?.text !== text) drafts.set(seat.id, { text, time: round.elapsed });
}
function smallerHouse(room: Room) {
  const seats = [...room.seats.values()];
  const first = seats.filter((seat) => seat.house === 0).length;
  return first > seats.length - first ? 1 : 0;
}
type Request = z.infer<typeof command>;
/** Things the host arranges in the lobby. */
function lobbyCommand(room: Room, seat: Seat, request: Request, now: number) {
  if (request.action === "ready") {
    seat.ready = request.ready;
    return;
  }
  if (request.action === "sync") return;
  if (seat.id !== room.host) throw Error("Host only.");
  if (request.action === "settings") {
    if (request.mode && request.mode !== room.mode) {
      room.mode = request.mode;
      room.rounds = roundChoices(room.mode)[0]!;
    }
    if (request.rounds !== undefined) {
      if (!roundChoices(room.mode).includes(request.rounds)) throw Error("Choose a listed length.");
      room.rounds = request.rounds;
    }
    if (request.level !== undefined) room.level = request.level;
    if (request.bypass !== undefined) room.bypass = request.bypass;
    if (request.houses) {
      const [left, right] = request.houses;
      if (left === right || ![left, right].every((name) => houses.includes(name!)))
        throw Error("Choose two different houses.");
      room.houses = request.houses;
    }
  } else if (request.action === "house") {
    const player = seatOf(room, request.player);
    if (player) player.house = 1 - player.house;
  } else if (request.action === "shuffle")
    shuffle([...room.seats.values()]).forEach((player, index) => (player.house = index % 2));
  else if (request.action === "start") {
    if (!snapshot(room, seat, now).canStart)
      throw Error(
        room.mode === "Rival Houses"
          ? "You need four ready players, with at least two in each house."
          : "The host needs at least four ready players.",
      );
    const seats = [...room.seats.values()];
    for (const player of seats) player.points = 0;
    const order = [seat, ...seats.filter((player) => player !== seat)].map((player) => player.id);
    const game: Game = {
      turn: 0,
      monarch: "",
      reign: 0,
      passed: [],
      options: [],
      started: now,
      round: null,
      deck: [],
      queue:
        room.mode === "Royal Rotation"
          ? Array.from({ length: room.rounds }, () => order).flat()
          : [],
      names: {},
      stats: {},
      twins: {},
      houseScores: [0, 0],
    };
    for (const player of seats) game.names[player.id] = player.name;
    room.game = game;
    open(
      room,
      game,
      oracleOnly(room) ? "" : room.mode === "Royal Rotation" ? game.queue.shift()! : seat.id,
      now,
    );
    schedule();
  } else throw Error("Action unavailable.");
}
/** Everything players do during a match. */
function matchCommand(room: Room, game: Game, seat: Seat, request: Request, now: number) {
  if (request.turn !== game.turn) throw Error("Round changed.");
  const { action, text } = request;
  const round = game.round;
  const mine = seat.id === game.monarch;
  if (!round) {
    if (!mine) throw Error("Action unavailable.");
    if (action === "lock") {
      const word = text.toUpperCase();
      if (offensive(word)) throw Error("Choose a friendlier word.");
      if (room.used.includes(word)) throw Error("Already played. Choose another word.");
      if (!words().valid(word) && !(room.bypass && /^[A-Z]{2,30}$/.test(word))) {
        const suggestion = /^[A-Z]+$/.test(word) ? words().suggest(word) : "";
        throw Error(
          suggestion ? `Not recognised. Did you mean ${suggestion}?` : "Choose a recognised word.",
        );
      }
      if (
        request.prediction &&
        (request.prediction === seat.id || !seatOf(room, request.prediction))
      )
        throw Error("Choose another player.");
      lock(room, game, word, now, request.prediction, request.category);
    } else if (action === "lookup") findClues(game, text.toUpperCase().slice(0, 30));
    else if (action === "reroll") game.options = offer(room);
    else if (action === "pass") passCrown(room, game, now);
    else throw Error("Choose a word or pass.");
    return;
  }
  if (round.done) {
    if (action !== "next" || seat.id !== room.host) throw Error("Action unavailable.");
    if (isFinal(room, game)) endMatch(room);
    else {
      open(room, game, successor(room, game, round, now), now);
      schedule();
    }
    return;
  }
  if (action === "guess") {
    // The answer itself always counts, whatever the filter thinks of it.
    if (text.toUpperCase() !== round.secret && offensive(text))
      throw Error("Please keep it friendly.");
    const error = guess(round, seat.id, text, words().valid, drafts.get(seat.id));
    if (error) throw Error(error);
    drafts.delete(seat.id);
  } else if (action === "chat") {
    const award = round.awards[seat.id];
    if (!text) throw Error("Enter a message.");
    if (offensive(text)) throw Error("Please keep it friendly.");
    if (silenced(room, seat)) throw Error("The court has muted your chat.");
    if (spoils(text, round.secret, mine || (!!award && award.solvedAt !== null)))
      throw Error("Keep the secret until the reveal.");
    const key = `chat ${seat.id}`;
    if ((round.cooldown[key] ?? 0) > round.elapsed) throw Error("One message at a time.");
    round.cooldown[key] = round.elapsed + 0.5;
    round.feed.push({
      id: seat.id,
      text,
      kind: "chat",
      side: round.teams ? seat.house : 0,
      points: 0,
    });
    game.names[seat.id] = seat.name;
  } else if (action === "decree" && mine && round.cards.includes(text as Card))
    playCard(round, text as Card);
  else if (action === "length" && mine && !round.first)
    for (const board of round.boards) board.lengthKnown = true;
  else throw Error("Unavailable during play.");
}
export function roomCommand(input: unknown, now = Date.now()) {
  const request = command.parse(input);
  for (const room of rooms.values()) maintain(room, now);
  const joining = request.action === "create" || request.action === "join";
  if (joining && offensive(request.name)) throw Error("Choose a friendlier name.");
  let code = request.code;
  if (request.action === "create") {
    if (rooms.size >= maxRooms) throw Error("Every court is busy. Try again later.");
    do {
      code = crypto.randomUUID().slice(0, 6).toUpperCase();
    } while (rooms.has(code));
    rooms.set(code, {
      code,
      host: "",
      seats: new Map(),
      updated: now,
      mode: "Seize the Crown",
      rounds: 2,
      level: defaultLevel,
      bypass: false,
      houses: ["Jade", "Ruby"],
      used: [],
    });
  }
  const room = rooms.get(code);
  if (!room) throw new GoneError("Court not found or expired.");
  const token = joining ? crypto.randomUUID() : request.token;
  if (joining) {
    if (room.seats.size >= 10) throw Error("Court is full.");
    const id = crypto.randomUUID();
    if (!room.host) room.host = id;
    room.seats.set(token, {
      id,
      name: request.name,
      shape: request.shape,
      colour: request.colour,
      ready: false,
      points: 0,
      seen: now,
      house: smallerHouse(room),
      reports: [],
    });
    // Late arrivals watch the current round and play from the next one.
    if (room.game) {
      room.game.names[id] = request.name;
      if (room.mode === "Royal Rotation") room.game.queue.push(id);
    }
  }
  const seat = room.seats.get(token);
  if (!seat) throw new GoneError("Your seat has gone. Join again.");
  seat.seen = room.updated = now;
  if (request.action === "leave") dropSeat(room, token, now);
  else if (request.action === "remove") {
    if (seat.id !== room.host) throw Error("Host only.");
    for (const [key, player] of room.seats)
      if (player.id === request.player && player !== seat) dropSeat(room, key, now);
  } else if (request.action === "report") {
    const player = seatOf(room, request.player);
    if (!player || player === seat) throw Error("Choose another player.");
    player.reports = player.reports.includes(seat.id)
      ? player.reports.filter((id) => id !== seat.id)
      : [...player.reports, seat.id];
  } else if (!joining) {
    if (request.draft !== undefined) noteDraft(room, seat, request.draft);
    if (request.action !== "sync" && room.game) matchCommand(room, room.game, seat, request, now);
    else lobbyCommand(room, seat, request, now);
  }
  return { token, view: snapshot(room, seat, now) };
}
/** Runs a command and turns the outcome into a status and body, for any kind of connection. */
export function answer(input: unknown): { status: number; body: object } {
  try {
    return { status: 200, body: roomCommand(input) };
  } catch (error) {
    if (error instanceof GoneError) return { status: 410, body: { error: error.message } };
    const expected = error instanceof Error && !(error instanceof z.ZodError);
    return {
      status: 400,
      body: { error: expected ? error.message : "Invalid room request." },
    };
  }
}
export async function handleRoom(request: globalThis.Request) {
  if (
    request.method !== "POST" ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 4096) return Response.json({ error: "Request too large." }, { status: 413 });
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid room request." }, { status: 400 });
  }
  const { status, body } = answer(input);
  if (status !== 200) return Response.json(body, { status });
  return Response.json(
    { ...body, origins: await inviteOrigins(request.url) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
let timer: ReturnType<typeof setInterval> | undefined;
function schedule() {
  if (timer) return;
  timer = setInterval(() => {
    const now = Date.now();
    for (const room of rooms.values()) maintain(room, now);
    if (![...rooms.values()].some((room) => room.game && !room.game.round?.done)) {
      clearInterval(timer);
      timer = undefined;
    }
  }, 500);
}
if (import.meta.hot) import.meta.hot.dispose(() => clearInterval(timer));

/** Everything needed to carry on after a restart. Contains answers and seat tokens: keep private. */
export function exportRooms(now = Date.now(), code?: string) {
  return JSON.stringify({
    version: 1,
    saved: now,
    rooms: [...rooms.values()]
      .filter((room) => !code || room.code === code)
      .map((room) => ({ ...room, seats: [...room.seats] })),
  });
}
/** Restores saved courts, giving back the time the server was down. */
export function importRooms(json: string, now = Date.now()) {
  const data = JSON.parse(json) as {
    version: number;
    saved: number;
    rooms: (Omit<Room, "seats"> & { seats: [string, Seat][] })[];
  };
  if (data.version !== 1) return;
  for (const saved of data.rooms) {
    if (rooms.has(saved.code) || now - saved.updated >= lifetime) continue;
    const room: Room = { ...saved, seats: new Map(saved.seats) };
    for (const seat of room.seats.values()) seat.seen = now;
    if (room.game) room.game.started += now - data.saved;
    rooms.set(room.code, room);
  }
  if (rooms.size) schedule();
}
export const roomCodes = () => [...rooms.keys()];
