/**
 * Remembers which seat this device holds. The tab's own copy keeps a refresh in the same seat and
 * lets several tabs play as different guests. The device copy survives a closed tab, so a phone
 * can offer to take its seat back.
 */
type Seat = { token: string; name: string };
const key = (code: string) => `court:${code}`;

export function tabSeat(code: string) {
  try {
    return sessionStorage.getItem(key(code)) ?? "";
  } catch {
    return "";
  }
}
export function deviceSeat(code: string): Seat | null {
  try {
    const seat: unknown = JSON.parse(localStorage.getItem(key(code)) ?? "null");
    return seat && typeof seat === "object" && "token" in seat && "name" in seat
      ? { token: String(seat.token), name: String(seat.name) }
      : null;
  } catch {
    return null;
  }
}
export function rememberSeat(code: string, seat: Seat) {
  try {
    sessionStorage.setItem(key(code), seat.token);
    localStorage.setItem(key(code), JSON.stringify(seat));
  } catch {
    /* Without storage, a refresh needs a new seat. */
  }
}
export function forgetSeat(code: string, token: string) {
  try {
    sessionStorage.removeItem(key(code));
    // Another tab may hold a newer seat at this court.
    if (deviceSeat(code)?.token === token) localStorage.removeItem(key(code));
  } catch {
    /* Nothing was stored. */
  }
}
