import { expect, it } from "vitest";
import { handleRoom, roomCommand } from "../lib/court/rooms.server";

it("keeps choices private and settles a human multiplayer solve", () => {
  const host = roomCommand({ action: "create" });
  const code = host.view.code;
  const seats = [host, ...Array.from({ length: 3 }, () => roomCommand({ action: "join", code }))];
  for (const seat of seats) roomCommand({ action: "ready", code, token: seat.token, ready: true });
  const run = (index: number, action: string, text = "", time = 0) =>
    roomCommand({ action, code, turn: 1, token: seats[index]!.token, text }, start + time).view;
  const start = Date.now();
  expect(run(0, "start").game).toMatchObject({ phase: "selection" });
  expect(run(1, "sync").game).toMatchObject({ options: [] });
  run(0, "lock", "CANDLE");
  expect(run(1, "guess", "CANDY").game).toMatchObject({ prefix: "CAND" });
  run(2, "guess", "CANDLE");
  expect(JSON.stringify(run(3, "sync"))).not.toContain("CANDLE");
  run(2, "sync", "", 9000);
  expect(run(3, "sync", "", 10000).game).toMatchObject({ phase: "reveal", answer: "CANDLE" });
  expect(run(0, "next", "", 10000).game).toMatchObject({ turn: 2, monarch: seats[2]!.view.me });
});

it("allows any dictionary word as the secret or a guess, and still filters names and chat", () => {
  const host = roomCommand({ action: "create" });
  const code = host.view.code;
  const seats = [host, ...Array.from({ length: 3 }, () => roomCommand({ action: "join", code }))];
  for (const seat of seats) roomCommand({ action: "ready", code, token: seat.token, ready: true });
  const run = (index: number, action: string, text = "") =>
    roomCommand({ action, code, turn: 1, token: seats[index]!.token, text }).view;
  run(0, "start");
  expect(run(0, "lock", "BITCH").game).toMatchObject({ phase: "active", secret: "BITCH" });
  expect(run(1, "guess", "BASTARD").game).toMatchObject({ prefix: "B" });
  expect(() => run(2, "chat", "what the fuck")).toThrow("friendly");
  expect(() => roomCommand({ action: "join", code, name: "Sh1thead" })).toThrow("friendlier name");
  expect(run(2, "guess", "BITCH").game).toMatchObject({ solved: true });
});

it("keeps seats across refresh, gates starts and transfers the host after 30 seconds", () => {
  const host = roomCommand({ action: "create" }, 0);
  const code = host.view.code;
  const guest = roomCommand({ action: "join", code }, 0);
  const sync = (now: number) => roomCommand({ action: "sync", code, token: guest.token }, now).view;
  expect(sync(1).members).toHaveLength(2);
  expect(sync(2).canStart).toBe(false);
  expect(() =>
    roomCommand({ action: "settings", code, token: guest.token, rounds: 12 }, 3),
  ).toThrow("Host only");
  expect(sync(29999).host).toBe(host.view.me);
  expect(sync(30000).host).toBe(guest.view.me);
  expect(() => sync(86430000)).toThrow("expired");
});
it("requires four ready players and caps the lobby at ten", () => {
  const host = roomCommand({ action: "create" });
  const code = host.view.code;
  for (let index = 0; index < 10; index++) {
    const { token } = index ? roomCommand({ action: "join", code }) : host;
    const { view } = roomCommand({ action: "ready", ready: true, code, token });
    expect(view.canStart).toBe(index >= 3);
  }
  expect(() => roomCommand({ action: "join", code })).toThrow("full");
});

it("lets only the host clear a missing player's seat from the lobby", async () => {
  const host = roomCommand({ action: "create" });
  const code = host.view.code;
  const [guest, other] = [0, 1].map(() => roomCommand({ action: "join", code }));
  const remove = (token: string, player: string) =>
    roomCommand({ action: "remove", code, token, player }).view.members.length;
  expect(() => remove(guest!.token, other!.view.me)).toThrow("Host only");
  expect(remove(host.token, host.view.me)).toBe(3);
  expect(remove(host.token, guest!.view.me)).toBe(2);
  const reply = await handleRoom(
    new Request("http://127.0.0.1:1/api/local-court", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync", code, token: guest!.token }),
    }),
  );
  expect(reply.status).toBe(410);
});
