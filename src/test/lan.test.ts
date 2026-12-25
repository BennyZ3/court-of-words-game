import { expect, it } from "vitest";
import { inviteOrigins, lanAddresses } from "../lib/court/lan.server";

const entry = (address: string, internal = false) => ({
  address,
  internal,
  netmask: "255.255.255.0",
  mac: "00:00:00:00:00:00",
  cidr: null,
  family: "IPv4" as const,
});

it("offers home network addresses before virtual adapters", () => {
  const adapters = {
    "vEthernet (WSL)": [entry("172.20.0.1")],
    "Loopback Pseudo-Interface 1": [entry("127.0.0.1", true)],
    Ethernet: [entry("169.254.8.8"), entry("10.0.0.4")],
    "Wi-Fi": [entry("192.168.1.23")],
  };
  expect(lanAddresses(adapters)).toEqual(["192.168.1.23", "10.0.0.4"]);
  expect(lanAddresses({ "vEthernet (WSL)": [entry("172.20.0.1")] })).toEqual(["172.20.0.1"]);
});

it("offers no invitation address when nothing is listening on the network", async () => {
  expect(await inviteOrigins("http://127.0.0.1:1/api/local-court")).toEqual([]);
});
