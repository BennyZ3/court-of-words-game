import { z } from "zod";
import type { Player } from "./sample";
import { inviteOrigins } from "./lan.server";
import entries from "an-array-of-english-words/index.json";
import { dictionary, draw, definitions, deal, shuffle } from "./words";
import {
  createRound,
  guess,
  standings,
  tick,
  selectionSeconds,
  decrees,
  playCard,
  canPlay,
  type Card,
  type Round,
} from "./engine";
const words = dictionary(entries);

const command = z.object({
  action: z.enum([
    "create",
    "join",
    "sync",
    "ready",
    "leave",
    "remove",
    "settings",
    "start",
    "lock",
    "pass",
    "guess",
    "chat",
    "next",
    "decree",
    "reroll",
  ]),
  text: z.string().trim().max(256).default(""),
  prediction: z.string().default(""),
  player: z.string().max(64).default(""),
  turn: z.number().int().default(0),
  code: z.string().trim().toUpperCase().max(8).default(""),
  token: z.string().max(64).default(""),
  name: z.string().trim().min(1).max(24).default("Guest"),
  colour: z.enum(["gold", "mint", "lilac", "coral", "blue", "pink"]).default("gold"),
  shape: z.enum(["arch", "circle", "square"]).default("arch"),
  ready: z.boolean().default(false),
  rounds: z.number().int().min(2).max(12).multipleOf(2).default(2),
});
type Seat = Player & { seen: number; ready: boolean };
type Game = {
  turn: number;
  monarch: string;
  reign: number;
  passed: string[];
  options: string[];
  used: string[];
  started: number;
  round: Round | null;
  deck: Card[];
};
type Room = {
  code: string;
  host: string;
  seats: Map<string, Seat>;
  updated: number;
  rounds: number;
  game?: Game;
};
/** The room or seat no longer exists, so retrying cannot help. */
class GoneError extends Error {}
const rooms = new Map<string, Room>();
const lifetime = 86400000;
function selection(monarch: string, now: number, previous?: Game): Game {
  const used = previous?.used ?? [];
  return {
    monarch,
    turn: (previous?.turn ?? 0) + 1,
    options: draw(-1, used),
    used,
    started: now,
    round: null,
    passed: [],
    reign: previous?.monarch === monarch ? previous.reign + 1 : 1,
    deck: shuffle(Object.keys(decrees) as Card[]),
  };
}
function lock(room: Room, game: Game, word: string, now: number, prediction = "") {
  const roster = [...room.seats.values()].map(({ id, name, shape, colour, points }) => ({
    id,
    name,
    shape,
    colour,
    points,
  }));
  const { cards, clues } = deal(game.deck, word);
  game.round = createRound(word, game.monarch, roster, false, prediction, cards, clues);
  game.used.push(word);
  game.started = now;
}
function advanceClock(room: Room, now: number) {
  const game = room.game;
  if (!game) return;
  const expiry = game.started + selectionSeconds * 1000;
  if (!game.round && now >= expiry) lock(room, game, shuffle(game.options)[0]!, expiry);
  if (game.round && !game.round.done) {
    tick(game.round, (now - game.started) / 1000);
    if (game.round.done) {
      const results = standings(game.round);
      for (const seat of room.seats.values())
        seat.points = results.find((player) => player.id === seat.id)!.points;
    }
  }
}
function gameView(room: Room, seat: Seat, now: number) {
  const game = room.game;
  if (!game) return null;
  const { turn, monarch, round } = game;
  const mine = monarch === seat.id;
  if (!round)
    return {
      phase: "selection" as const,
      turn,
      monarch,
      seconds: Math.ceil(selectionSeconds - (now - game.started) / 1000),
      options: mine ? game.options : [],
    };
  if (round.done)
    return {
      phase: "reveal" as const,
      turn,
      monarch,
      answer: round.secret,
      definition: definitions[round.secret],
      first: round.first,
      prophecy: round.prophecy,
      awards: round.awards,
    };
  const board = round.boards[0]!;
  const scores = round.frozenScores ?? standings(round);
  return {
    phase: "active" as const,
    turn,
    monarch,
    seconds: Math.ceil(round.deadline - round.elapsed),
    first: round.first,
    prefix: board.prefix,
    tiles: Array.from(board.lengthKnown ? round.secret : board.prefix, (letter, index) =>
      index < board.prefix.length ||
      index === round.randomIndex ||
      (round.last && index === round.secret.length - 1)
        ? letter
        : "_",
    ).join(""),
    secret: mine ? round.secret : undefined,
    solved: round.awards[seat.id]?.solvedAt !== null,
    cards: mine ? round.cards.map((card) => ({ card, enabled: canPlay(round, card) })) : [],
    active: round.active
      ? { card: round.active.card, seconds: Math.ceil(round.active.end - round.elapsed) }
      : null,
    vowels: round.vowels ? (round.secret.match(/[AEIOU]/g)?.length ?? 0) : null,
    feed: round.feed.slice(-60),
    scores,
  };
}
function maintain(room: Room, now: number) {
  if (now - room.updated >= lifetime) {
    rooms.delete(room.code);
    return;
  }
  advanceClock(room, now);
  const seats = [...room.seats.values()];
  const host = seats.find((seat) => seat.id === room.host);
  if (!host || now - host.seen >= 30000)
    room.host = seats.find((seat) => now - seat.seen < 10000)?.id ?? seats[0]!.id;
}
function snapshot(room: Room, seat: Seat, now: number) {
  const members = [...room.seats.values()].map(({ seen, ...player }) => ({
    ...player,
    connected: now - seen < 10000,
  }));
  return {
    code: room.code,
    host: room.host,
    me: seat.id,
    rounds: room.rounds,
    members,
    game: gameView(room, seat, now),
    canStart: members.length >= 4 && members.every((member) => member.connected && member.ready),
  };
}
export type RoomView = ReturnType<typeof snapshot>;
export function roomCommand(input: unknown, now = Date.now()) {
  const request = command.parse(input);
  for (const room of rooms.values()) maintain(room, now);
  const joining = request.action === "create" || request.action === "join";
  let code = request.code;
  if (request.action === "create") {
    do {
      code = crypto.randomUUID().slice(0, 6).toUpperCase();
    } while (rooms.has(code));
    rooms.set(code, { code, host: "", seats: new Map(), updated: now, rounds: 2 });
  }
  const room = rooms.get(code);
  if (!room) throw new GoneError("Court not found or expired.");
  const token = joining ? crypto.randomUUID() : request.token;
  if (joining) {
    if (room.game) throw Error("Match already in progress.");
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
    });
  }
  const seat = room.seats.get(token);
  if (!seat) throw new GoneError("Your seat has gone. Join again.");
  seat.seen = room.updated = now;
  const game = room.game;
  if (game && request.action !== "sync") {
    if (request.turn !== game.turn) throw Error("Round changed.");
    const round = game.round;
    const others = [...room.seats.values()].filter((player) => player.id !== game.monarch);
    if (request.action === "next" && round?.done && seat.id === room.host) {
      if (game.turn === room.rounds) {
        delete room.game;
        for (const player of room.seats.values()) player.ready = false;
      } else {
        let next = round.first || game.monarch;
        if (!next || (next === game.monarch && game.reign >= 3)) next = others[0]!.id;
        room.game = selection(next, now, game);
        schedule();
      }
    } else if (!round && seat.id === game.monarch) {
      if (request.action === "lock") {
        const word = request.text.toUpperCase();
        if (!words.valid(word) || game.used.includes(word))
          throw Error("Choose a recognised, unused word.");
        if (request.prediction && !others.some((player) => player.id === request.prediction))
          throw Error("Choose another player.");
        lock(room, game, word, now, request.prediction);
      } else if (request.action === "reroll") game.options = draw(-1, game.used);
      else if (request.action === "pass") {
        game.passed.push(seat.id);
        game.monarch =
          others.find((player) => !game.passed.includes(player.id) && now - player.seen < 10000)
            ?.id ?? "";
        game.reign = 1;
        game.started = now;
        game.options = draw(-1, game.used);
        if (!game.monarch) lock(room, game, game.options[0]!, now);
      } else throw Error("Choose a word or pass.");
    } else if (round && !round.done) {
      if (request.action === "guess") {
        const error = guess(round, seat.id, request.text, words.valid);
        if (error) throw Error(error);
      } else if (request.action === "chat") {
        if (
          !request.text ||
          request.text
            .toUpperCase()
            .replace(/[^A-Z]/g, "")
            .includes(round.secret)
        )
          throw Error("Enter a message without the answer.");
        round.feed.push({ id: seat.id, text: request.text, kind: "chat", side: 0, points: 0 });
      } else if (
        request.action === "decree" &&
        seat.id === game.monarch &&
        round.cards.includes(request.text as Card)
      )
        playCard(round, request.text as Card);
      else throw Error("Unavailable during play.");
    } else throw Error("Action unavailable.");
    return { token, view: snapshot(room, seat, now) };
  }
  if (request.action === "start") {
    if (seat.id !== room.host || !snapshot(room, seat, now).canStart)
      throw Error("The host needs at least four ready players.");
    for (const player of room.seats.values()) player.points = 0;
    room.game = selection(seat.id, now);
    schedule();
  }
  if (request.action === "ready") seat.ready = request.ready;
  if (request.action === "settings") {
    if (seat.id !== room.host) throw Error("Host only.");
    room.rounds = request.rounds;
  }
  if (request.action === "remove") {
    if (seat.id !== room.host) throw Error("Host only.");
    for (const [key, player] of room.seats)
      if (player.id === request.player && player !== seat) room.seats.delete(key);
  }
  if (request.action === "leave") {
    room.seats.delete(token);
    if (!room.seats.size) rooms.delete(code);
    else maintain(room, now);
  }
  return { token, view: snapshot(room, seat, now) };
}
export async function handleRoom(request: Request) {
  if (
    request.method !== "POST" ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 405 });
  try {
    const reply = roomCommand(await request.json());
    return Response.json(
      { ...reply, origins: await inviteOrigins(request.url) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error && !(error instanceof z.ZodError)
            ? error.message
            : "Invalid room request.",
      },
      { status: error instanceof GoneError ? 410 : 400 },
    );
  }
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
