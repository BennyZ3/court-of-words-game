import { connect } from "node:net";
import { networkInterfaces } from "node:os";

type Interfaces = ReturnType<typeof networkInterfaces>;
// Adapters that belong to virtual machines or tunnels: other phones cannot reach these.
const virtual = /vethernet|wsl|hyper-v|virtualbox|vmware|docker|tailscale|zerotier|vpn|tunnel/i;
const rank = (address: string) =>
  address.startsWith("192.168.") ? 0 : address.startsWith("10.") ? 1 : 2;

/** Private IPv4 addresses other devices on the same network could use, likeliest first. */
export function lanAddresses(interfaces: Interfaces = networkInterfaces()) {
  const found = Object.entries(interfaces).flatMap(([name, entries]) =>
    (entries ?? [])
      .filter(
        (entry) =>
          entry.family === "IPv4" &&
          !entry.internal &&
          /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(entry.address),
      )
      .map(({ address }) => ({ address, virtual: virtual.test(name) })),
  );
  const real = found.filter((entry) => !entry.virtual);
  return (real.length ? real : found)
    .map((entry) => entry.address)
    .sort((left, right) => rank(left) - rank(right));
}

function listening(host: string, port: number) {
  return new Promise<boolean>((resolve) => {
    const socket = connect({ host, port });
    const finish = (open: boolean) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(500, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}

const cache = new Map<number, { expires: number; origins: Promise<string[]> }>();
/**
 * Origins to put in invitations. Empty when the server only listens on this computer.
 * This cannot see a firewall that blocks other devices.
 */
export function inviteOrigins(url: string, now = Date.now()) {
  const port = Number(new URL(url).port || 80);
  const cached = cache.get(port);
  if (cached && cached.expires > now) return cached.origins;
  const origins = Promise.all(
    lanAddresses().map(async (address) =>
      (await listening(address, port)) ? [`http://${address}:${port}`] : [],
    ),
  ).then((results) => results.flat());
  cache.set(port, { expires: now + 10000, origins });
  return origins;
}
