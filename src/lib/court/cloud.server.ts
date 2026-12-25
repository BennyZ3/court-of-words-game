import { answer, exportRooms, importRooms, roomCodes } from "./rooms.server";

/** The parts of a Cloudflare Durable Object this needs. */
type Storage = {
  list<T>(options: { prefix: string }): Promise<Map<string, T>>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<boolean>;
};
type ServerSocket = WebSocket & { accept(): void };
declare const WebSocketPair: new () => { 0: WebSocket; 1: ServerSocket };

const prefix = "court:";
const saveEvery = 5000;

/** Counts events per visitor in a fixed window. */
export function limiter(most: number, windowMs: number) {
  const counts = new Map<string, { count: number; ends: number }>();
  return (key: string, now = Date.now()) => {
    if (counts.size > 5000)
      for (const [name, entry] of counts) if (entry.ends <= now) counts.delete(name);
    const entry = counts.get(key);
    if (!entry || entry.ends <= now) {
      counts.set(key, { count: 1, ends: now + windowMs });
      return true;
    }
    return ++entry.count <= most;
  };
}

/**
 * Every shared court, in one long-lived Cloudflare object. Phones hold a single connection each and
 * send the same requests a home server takes over HTTP, which the free plan counts at 20 to 1.
 */
export class CourtHub {
  private sockets = new Map<string, number>();
  private saved = new Map<string, string>();
  private timer: ReturnType<typeof setInterval> | undefined;
  private saving = false;
  // Friends on one Wi-Fi share an address, so these leave room for a full party.
  private mayCreate = limiter(20, 3600000);
  private mayMiss = limiter(40, 600000);

  constructor(private storage: Storage) {}

  async restore() {
    for (const [key, json] of await this.storage.list<string>({ prefix })) {
      const code = key.slice(prefix.length);
      try {
        importRooms(json);
      } catch (error) {
        console.error("A saved court could not be read.", error);
      }
      if (roomCodes().includes(code)) this.saved.set(code, "");
      else await this.storage.delete(key);
    }
  }

  connect(request: Request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response(null, { status: 426 });
    // Only this site's own pages may open a connection.
    const origin = request.headers.get("Origin");
    if (origin && new URL(origin).host !== new URL(request.url).host)
      return new Response(null, { status: 403 });
    const visitor = request.headers.get("CF-Connecting-IP") ?? "local";
    const open = this.sockets.get(visitor) ?? 0;
    if (open >= 40) return new Response(null, { status: 429 });
    this.sockets.set(visitor, open + 1);
    const pair = new WebSocketPair();
    const socket = pair[1];
    socket.accept();
    const steady = limiter(100, 10000);
    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      const left = (this.sockets.get(visitor) ?? 1) - 1;
      if (left > 0) this.sockets.set(visitor, left);
      else this.sockets.delete(visitor);
    };
    socket.addEventListener("close", finish);
    socket.addEventListener("error", finish);
    socket.addEventListener("message", ({ data }) => {
      if (!steady("")) {
        socket.close(1008, "Too many messages");
        finish();
        return;
      }
      if (typeof data === "string") socket.send(this.reply(data, visitor));
    });
    this.keepSaving();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  private reply(data: string, visitor: string) {
    let id = 0;
    let payload: { action?: unknown } = {};
    try {
      if (data.length > 4096) throw Error();
      const message = JSON.parse(data);
      id = Number(message.id) || 0;
      payload = message.payload ?? {};
    } catch {
      return JSON.stringify({ id, status: 400, body: { error: "Invalid room request." } });
    }
    if (payload.action === "create" && !this.mayCreate(visitor))
      return JSON.stringify({
        id,
        status: 429,
        body: { error: "Too many new courts. Try again in an hour." },
      });
    const { status, body } = answer(payload);
    // Slows anyone guessing court codes.
    if (status === 410 && !this.mayMiss(visitor))
      return JSON.stringify({
        id,
        status: 429,
        body: { error: "Too many tries. Wait ten minutes." },
      });
    return JSON.stringify({ id, status, body: { ...body, origins: [] } });
  }

  private keepSaving() {
    this.timer ??= setInterval(() => void this.save(), saveEvery);
  }
  /** Writes only the courts that changed, and stops the clock once nobody is connected. */
  async save() {
    if (this.saving) return;
    this.saving = true;
    try {
      const idle = !this.sockets.size;
      const codes = new Set(roomCodes());
      for (const code of codes) {
        const json = exportRooms(Date.now(), code);
        // Timestamps alone change while people wait in a lobby.
        const content = json.replace(/"(saved|seen|updated)":\d+/g, "");
        if (content === this.saved.get(code)) continue;
        await this.storage.put(prefix + code, json);
        this.saved.set(code, content);
      }
      for (const code of this.saved.keys())
        if (!codes.has(code)) {
          await this.storage.delete(prefix + code);
          this.saved.delete(code);
        }
      if (idle && !this.sockets.size) {
        clearInterval(this.timer);
        this.timer = undefined;
      }
    } catch (error) {
      console.error("Courts could not be saved.", error);
    } finally {
      this.saving = false;
    }
  }
}
