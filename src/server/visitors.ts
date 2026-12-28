import { reverse, resolve } from "node:dns/promises";
import { getRequestEvent, markSafeError } from "@solidjs/web";
import { TOO_MANY } from "@/lib/config/constants";
import { addReads as postReads } from "@/openapi";

/** What one address may read, a person never comes near it. Offices and mobile networks share theirs. */
const PER_MINUTE = 120;
const PER_DAY = 3000;
/** And all addresses of one network together, a rented server has many. */
const NETWORK_PER_MINUTE = 600;
const NETWORK_PER_DAY = 10_000;
/** Reads of a network in a day from which the dashboard gets its name. */
const BUSY_NETWORK = 300;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const CLEAN_EVERY = 60 * MINUTE;
const ENGINES_KEPT = 20_000;

type Reads = { day: number; today: number; minute: number; now: number };
const visitors = new Map<string, Reads>();
let cleaned = Date.now();
/** Rendering a page asks for its job more than once. */
const counted = new WeakSet<Request>();

/** The groups of an IPv6 address, `::` written out. */
const groups = (ip: string) => {
  const [head = "", tail] = ip.split("::");
  const first = head.split(":").filter(Boolean);
  const last = tail?.split(":").filter(Boolean) ?? [];
  const zeros = Array.from(
    { length: Math.max(0, 8 - first.length - last.length) },
    () => "0",
  );
  return [...first, ...zeros, ...last];
};

/** A home has a whole /64 of IPv6 addresses, those count as one. The network is the /24, or the /48 of IPv6. */
const placesOf = (ip: string) =>
  ip.includes(":")
    ? {
        home: groups(ip).slice(0, 4).join(":"),
        network: `${groups(ip).slice(0, 3).join(":")}::/48`,
      }
    : { home: ip, network: `${ip.split(".").slice(0, 3).join(".")}.0/24` };

/** The reads of an address or network, its day and minute started again when they are over. */
function readsOf(key: string, now: number) {
  const seen = visitors.get(key) ?? { day: now, today: 0, minute: now, now: 0 };
  visitors.set(key, seen);
  if (now - seen.day > DAY) Object.assign(seen, { day: now, today: 0 });
  if (now - seen.minute > MINUTE) Object.assign(seen, { minute: now, now: 0 });
  return seen;
}

type Tally = {
  people: number;
  engines: number;
  refused: number;
  networks: Map<string, { reads: number; refused: number }>;
};
const tally: Tally = { people: 0, engines: 0, refused: 0, networks: new Map() };
let telling = false;

/** Hands the counts to the API for the operator's dashboard. A quiet network stays here, only its sum goes. */
async function tell() {
  telling = false;
  const { people, engines, refused } = tally;
  Object.assign(tally, { people: 0, engines: 0, refused: 0 });
  const networks = [];
  for (const [network, counts] of tally.networks) {
    if ((visitors.get(network)?.today ?? 0) < BUSY_NETWORK && !counts.refused)
      continue;
    tally.networks.delete(network);
    networks.push({ network, ...counts });
  }
  // Lost counts are no reason to fail.
  await postReads({ people, engines, refused, networks }).catch(() => {});
}

function count(what: "people" | "engines" | "refused", reads: number) {
  tally[what] += reads;
  if (telling) return;
  telling = true;
  setTimeout(() => void tell(), MINUTE);
}

function countNetwork(network: string, what: "reads" | "refused", n: number) {
  const counts = tally.networks.get(network) ?? { reads: 0, refused: 0 };
  tally.networks.set(network, counts);
  counts[what] += n;
}

/** Search engines whose addresses carry their name, the name leads back to the address. */
const ENGINE = /google|bing|applebot|yandex/i;
const ENGINE_HOST =
  /\.(?:googlebot\.com|google\.com|search\.msn\.com|applebot\.apple\.com|yandex\.(?:com|net|ru))$/;
const engines = new Map<string, Promise<boolean>>();

async function lookUp(ip: string) {
  try {
    const names = await reverse(ip);
    for (const name of names.filter((n) => ENGINE_HOST.test(n)))
      if ((await resolve(name, ip.includes(":") ? "AAAA" : "A")).includes(ip))
        return true;
  } catch {
    // No name, so no engine.
  }
  return false;
}

function isEngine(ip: string, agent: string) {
  if (!ENGINE.test(agent)) return Promise.resolve(false);
  if (engines.size > ENGINES_KEPT) engines.clear();
  const known = engines.get(ip) ?? lookUp(ip);
  engines.set(ip, known);
  return known;
}

/**
 * Counts job reads of the visitor's address, one is a job or a page of the list, and refuses them over the limit. The
 * job data is not to be copied in bulk. In memory only, each of the two instances counts for itself.
 */
export async function admitReads(reads = 1) {
  const request = getRequestEvent()?.request;
  if (!request || counted.has(request)) return;
  counted.add(request);
  const headers = request.headers;
  // Cloudflare sets it on every request from outside, nothing else reaches the site.
  const ip = headers.get("cf-connecting-ip");
  if (!ip) return;
  if (await isEngine(ip, headers.get("user-agent") ?? "")) {
    count("engines", reads);
    return;
  }
  const now = Date.now();
  if (now - cleaned > CLEAN_EVERY) {
    cleaned = now;
    for (const [key, seen] of visitors)
      if (now - seen.day > DAY) {
        visitors.delete(key);
        tally.networks.delete(key);
      }
  }
  const places = placesOf(ip);
  const home = readsOf(places.home, now);
  const network = readsOf(places.network, now);
  if (
    home.today + reads > PER_DAY ||
    home.now + reads > PER_MINUTE ||
    network.today + reads > NETWORK_PER_DAY ||
    network.now + reads > NETWORK_PER_MINUTE
  ) {
    count("refused", reads);
    countNetwork(places.network, "refused", reads);
    // Marked safe, else a production server function replaces the message.
    throw markSafeError(new Error(TOO_MANY));
  }
  count("people", reads);
  countNetwork(places.network, "reads", reads);
  for (const seen of [home, network]) {
    seen.today += reads;
    seen.now += reads;
  }
}
