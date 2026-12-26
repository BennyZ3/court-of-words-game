import { z } from "zod";
import { accessories, colours, expressions, newBot, shapes, type Player } from "./sample";
import { inviteOrigins } from "./lan.server";
import { categories, lookUp, type Found } from "./lookup";
import { adapt, oracleModes } from "./adaptive";
import { seenLimit } from "./seen";
import { honours, record, sharedGuesses, type Tally } from "./honours";
import { offensive } from "./language.server";
import entries from "an-array-of-english-words/index.json";
import {
  advance,
  dictionary,
  draw,
  deal,
  defaultLevel,
  definitions,
  levels,
  newDeck,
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
  assists,
  helps,
  letterNotes,
  lettersFound,
  openingCategory,
  shows,
  houses,
  houseEarnings,
  minPlayers,
  modes,
  roundChoices,
  defaultRounds,
  playCard,
  canPlay,
  side,
  type Assist,
  type Assists,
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
    "bot",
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
  colour: z.enum(colours).default("gold"),
  shape: z.enum(shapes).default("arch"),
  expression: z.enum(expressions).default("smile"),
  accessory: z.enum(accessories).default("none"),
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
  adaptive: z.boolean().optional(),
  /** Words the player's device has seen lately, so that they come up less often. */
  seen: z.array(z.string().max(35)).max(seenLimit).optional(),
  assists: z
    .object(
      Object.fromEntries(assists.map((name) => [name, z.boolean().optional()])) as Record<
        Assist,
        z.ZodOptional<z.ZodBoolean>
      >,
    )
    .optional(),
  houses: z.array(z.string()).length(2).optional(),
  /** A guess still being typed. Only ever used to time-stamp it, never shown or saved. */
  draft: z.string().max(64).optional(),
});
type Mode = (typeof modes)[number];
type Seat = Player & {
  /** Played by the server: always here, always ready, never the host. */
  bot?: boolean;
  seen: number;
  ready: boolean;
  house: number;
  /** Seats that reported this player's chat. */
  reports: string[];
};
type Game = Tally & {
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
  houseScores: number[];
  /** With adaptive difficulty, the level of the current word and why it last moved. */
  level?: number;
  shift?: string;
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
  adaptive?: boolean;
  /** Words this court's players have seen in earlier matches. */
  seen?: string[];
  /** Missing from courts saved before it existed. */
  assists?: Assists;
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
/** How long a bot takes to choose its secret word. */
const botChoice = 4000;

const oracleOnly = (room: Room) => oracleModes(room.mode);
const adapting = (room: Room) => !!room.adaptive && oracleOnly(room);
const present = (seat: Seat | undefined, now: number) =>
  !!seat && (!!seat.bot || now - seat.seen < away);
const people = (room: Room) => [...room.seats.values()].filter((seat) => !seat.bot);
const seatOf = (room: Room, id: string) => [...room.seats.values()].find((seat) => seat.id === id);

function offer(room: Room) {
  const options = draw(room.game?.level ?? room.level, room.used, room.seen);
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
  game.deck = newDeck(room.assists);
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
  const roster = seats.map(({ id, name, shape, colour, expression, accessory, points }) => ({
    id,
    name,
    shape,
    colour,
    expression,
    accessory,
    points,
  }));
  for (const seat of seats) game.names[seat.id] = seat.name;
  const { cards, clues } = deal(game.deck, word, {
    ...game.lookups?.[word],
    ...(category !== undefined && { category: categories.includes(category) ? category : "" }),
  });
  const first =
    room.mode === "Rival Houses" && seats.filter((seat) => seat.house === 0).map((seat) => seat.id);
  game.round = createRound(
    word,
    game.monarch,
    roster,
    first,
    prediction,
    cards,
    clues,
    room.assists,
  );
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
  if (!words().valid(word)) found[word] = {};
  else
    void lookUp(word).then((result) => {
      found[word] = result;
    });
}
function settle(room: Room, game: Game, round: Round) {
  for (const { id, points } of standings(round)) {
    const seat = seatOf(room, id);
    if (seat) seat.points = points;
    drafts.delete(id);
  }
  record(game, round);
  if (game.level !== undefined) {
    const { level, note } = adapt(game.level, round, (id) => !!seatOf(room, id)?.bot);
    game.level = level;
    game.shift = note;
  }
  if (round.teams)
    houseEarnings(round).forEach((points, team) => (game.houseScores[team]! += points));
}
function advanceClock(room: Room, now: number) {
  const game = room.game;
  if (!game) return;
  const expiry = game.started + selectionSeconds * 1000;
  if (!game.round && seatOf(room, game.monarch)?.bot && now >= game.started + botChoice) {
    const others = [...room.seats.values()].filter((seat) => seat.id !== game.monarch);
    const prediction = others.length > 1 ? shuffle(others)[0]!.id : "";
    lock(room, game, game.options[0]!, now, prediction);
  } else if (!game.round && now >= expiry) lock(room, game, shuffle(game.options)[0]!, expiry);
  else if (!game.round && !present(seatOf(room, game.monarch), now)) passCrown(room, game, now);
  if (game.round && !game.round.done) {
    const time = (now - game.started) / 1000;
    if (people(room).length < room.seats.size)
      advance(game.round, time, words(), (id) => !!seatOf(room, id)?.bot);
    else tick(game.round, time);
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
      shift: shared.final ? undefined : game.shift,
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
    fresh: board.fresh,
    tiles: Array.from(
      // Before the length is known, nothing past the furthest revealed letter may leave the server.
      board.lengthKnown
        ? round.secret
        : round.secret.slice(
            0,
            Math.max(
              board.prefix.length,
              round.randomIndex + 1,
              ...(board.placed ?? []).map((index) => index + 1),
            ),
          ),
      (letter, index) => (shows(round, board, index) ? letter : "_"),
    ).join(""),
    secret: mine ? round.secret : undefined,
    watching,
    solved: !watching && round.awards[seat.id]!.solvedAt !== null,
    lengthKnown: board.lengthKnown,
    anyWord: helps(round.assists, "anyWord"),
    near: !!round.awards[seat.id]?.near,
    notes: letterNotes(round, team),
    category: openingCategory(round),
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
    rivalLetters: round.teams ? lettersFound(round.boards[1 - team]!) : null,
  };
}
function dropSeat(room: Room, key: string, now: number) {
  const seat = room.seats.get(key);
  if (!seat) return;
  room.seats.delete(key);
  drafts.delete(seat.id);
  const left = people(room);
  if (!left.length) {
    rooms.delete(room.code);
    return;
  }
  for (const other of room.seats.values())
    other.reports = other.reports.filter((id) => id !== seat.id);
  if (room.host === seat.id) room.host = (left.find((other) => present(other, now)) ?? left[0]!).id;
  const game = room.game;
  if (!game) return;
  game.queue = game.queue.filter((id) => id !== seat.id);
  if (room.seats.size < 2) endMatch(room);
  else if (!game.round && game.monarch === seat.id) passCrown(room, game, now);
}
function endMatch(room: Room) {
  delete room.game;
  for (const seat of room.seats.values()) {
    seat.ready = !!seat.bot;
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
  const seats = people(room);
  const host = seats.find((seat) => seat.id === room.host);
  if (!host || now - host.seen >= 30000)
    room.host = seats.find((seat) => present(seat, now))?.id ?? seats[0]!.id;
}
/** Two or more players, and at least half of the others, silence a reported player's chat. */
const silenced = (room: Room, seat: Seat) =>
  seat.reports.length >= Math.max(2, Math.ceil((people(room).length - 1) / 2));
function snapshot(room: Room, seat: Seat, now: number) {
  const hosting = seat.id === room.host;
  const members = [...room.seats.values()].map((member) => ({
    id: member.id,
    name: member.name,
    colour: member.colour,
    shape: member.shape,
    expression: member.expression,
    accessory: member.accessory,
    points: member.points,
    bot: !!member.bot,
    ready: member.ready,
    house: member.house,
    connected: present(member, now),
    silenced: silenced(room, member),
    reported: member.reports.includes(seat.id),
    reports: hosting ? member.reports.length : 0,
  }));
  const balanced =
    room.mode !== "Rival Houses" ||
    [0, 1].every((house) => members.some((member) => member.house === house));
  return {
    code: room.code,
    host: room.host,
    me: seat.id,
    mode: room.mode,
    rounds: room.rounds,
    roundChoices: roundChoices(room.mode),
    level: room.level,
    bypass: room.bypass,
    adaptive: !!room.adaptive,
    assists: room.assists ?? {},
    houses: room.houses,
    members,
    game: gameView(room, seat, now),
    canStart:
      members.length >= minPlayers &&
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
/** Seats someone. Late arrivals watch the current round and play from the next one. */
function addSeat(
  room: Room,
  key: string,
  { name, shape, expression, accessory, colour }: Omit<Player, "id" | "points">,
  now: number,
  bot = false,
) {
  if (room.seats.size >= 10) throw Error("Court is full.");
  const id = crypto.randomUUID();
  if (!room.host) room.host = id;
  room.seats.set(key, {
    id,
    name,
    shape,
    expression,
    accessory,
    colour,
    bot,
    ready: bot,
    points: 0,
    seen: now,
    house: smallerHouse(room),
    reports: [],
  });
  if (!room.game) return;
  room.game.names[id] = name;
  if (room.mode === "Royal Rotation") room.game.queue.push(id);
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
      room.rounds = defaultRounds(room.mode);
    }
    if (request.rounds !== undefined) {
      if (!roundChoices(room.mode).includes(request.rounds)) throw Error("Choose a listed length.");
      room.rounds = request.rounds;
    }
    if (request.level !== undefined) room.level = request.level;
    if (request.bypass !== undefined) room.bypass = request.bypass;
    if (request.adaptive !== undefined) room.adaptive = request.adaptive;
    if (request.assists) room.assists = { ...room.assists, ...request.assists };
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
          ? "Each house needs at least one player, and everyone must be ready."
          : "You need at least two players, and everyone must be ready.",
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
      ...(adapting(room) && { level: room.level }),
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
      // With one guesser there is nothing to predict.
      const prediction = room.seats.size > 2 ? request.prediction : "";
      lock(room, game, word, now, prediction, request.category);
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
    addSeat(room, token, request, now);
    const seen = request.seen?.filter((word) => Object.hasOwn(definitions, word)) ?? [];
    room.seen = [...new Set([...(room.seen ?? []), ...seen])];
  }
  const seat = room.seats.get(token);
  if (!seat) throw new GoneError("Your seat has gone. Join again.");
  seat.seen = room.updated = now;
  if (request.action === "leave") dropSeat(room, token, now);
  else if (request.action === "bot") {
    if (seat.id !== room.host) throw Error("Host only.");
    const names = [...room.seats.values()].map(({ name }) => name);
    addSeat(room, crypto.randomUUID(), newBot(names), now, true);
  } else if (request.action === "remove") {
    if (seat.id !== room.host) throw Error("Host only.");
    for (const [key, player] of room.seats)
      if (player.id === request.player && player !== seat) dropSeat(room, key, now);
  } else if (request.action === "report") {
    const player = seatOf(room, request.player);
    if (!player || player === seat || player.bot) throw Error("Choose another player.");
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
    // Colour clues were once a setting of their own.
    if ((saved as { colourClues?: boolean }).colourClues && !room.assists)
      room.assists = { colourClues: true };
    const round = room.game?.round as (Round & { colourClues?: boolean }) | null | undefined;
    if (round) round.assists ??= { colourClues: !!round.colourClues };
    for (const seat of room.seats.values()) seat.seen = now;
    if (room.game) room.game.started += now - data.saved;
    rooms.set(room.code, room);
  }
  if (rooms.size) schedule();
}
export const roomCodes = () => [...rooms.keys()];
