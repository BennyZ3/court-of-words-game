import type { RoomView } from "./rooms.server";

export type Reply = { view: RoomView; token: string; origins: string[] };
/** The server answered that this court or seat no longer exists. */
export class GoneError extends Error {}
const unreachable = () => Error("Could not reach the court. Check your connection.");

function settle(status: number, data: Reply & { error?: string }) {
  if (status === 410) throw new GoneError(data.error);
  if (status !== 200) throw Error(data.error || "Court unavailable.");
  return data;
}
async function overHttp(payload: object) {
  const response = await fetch("/api/local-court", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {
    throw unreachable();
  });
  return settle(response.status, await response.json());
}

type Waiting = { done: (status: number, body: Reply) => void; fail: () => void };
let line: Promise<WebSocket> | null = null;
const waiting = new Map<number, Waiting>();
let count = 0;
function dial() {
  const socket = new WebSocket(`${location.origin.replace(/^http/, "ws")}/api/court`);
  const opened = new Promise<WebSocket>((resolve, reject) => {
    socket.addEventListener("open", () => resolve(socket));
    socket.addEventListener("close", () => {
      if (line === opened) line = null;
      reject(unreachable());
      for (const [id, entry] of waiting) {
        waiting.delete(id);
        entry.fail();
      }
    });
  });
  socket.addEventListener("message", ({ data }) => {
    const { id, status, body } = JSON.parse(data);
    waiting.get(id)?.done(status, body);
    waiting.delete(id);
  });
  return opened;
}
/** One connection per phone. After a silence it hangs up, so the next request dials afresh. */
async function overSocket(payload: object) {
  const current = (line ??= dial());
  const id = ++count;
  return new Promise<Reply>((resolve, reject) => {
    const timer = setTimeout(() => {
      waiting.delete(id);
      if (line === current) line = null;
      void current.then((socket) => socket.close()).catch(() => {});
      reject(unreachable());
    }, 8000);
    const fail = () => {
      clearTimeout(timer);
      reject(unreachable());
    };
    current.then((socket) => {
      waiting.set(id, {
        fail,
        done: (status, body) => {
          clearTimeout(timer);
          try {
            resolve(settle(status, body));
          } catch (error) {
            reject(error);
          }
        },
      });
      try {
        socket.send(JSON.stringify({ id, payload }));
      } catch {
        waiting.delete(id);
        fail();
      }
    }, fail);
  });
}
/** Frees the connection when a player leaves the court. */
export function hangUp() {
  const current = line;
  line = null;
  void current?.then((socket) => socket.close()).catch(() => {});
}
export const request: (payload: object) => Promise<Reply> =
  import.meta.env.MODE === "cloud" ? overSocket : overHttp;
