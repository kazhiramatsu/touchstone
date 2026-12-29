// What `URL` and `URLSearchParams` give is known: texts, and one list of what is searched for that belongs to the address. What they are given
// they make texts of.
/// <reference types="node" />
import { fileURLToPath, pathToFileURL, URL as Address, URLSearchParams as Search } from "node:url";
import { existsSync } from "node:fs";
const log = (...xs: unknown[]): void => { for (const x of xs) console.log(x); };
const u = new URL("/x?a=1#h", "https://b.example:81/"), parts: string[] = [u.href, u.origin, u.protocol, u.username, u.password, u.host, u.hostname, u.port, u.pathname, u.search, u.hash, u.toString(), u.toJSON(), `${u}`];
log(parts.length, u.searchParams === u.searchParams, JSON.stringify({ u }), Object.keys(u), u);
u.hash = "z"; u.port = "82"; u.searchParams.append("b", "2"); u.pathname += "/y"; log(u.href.length);
const q: string | null = u.searchParams.get("a"), all: string[] = u.searchParams.getAll("a"), has: boolean = u.searchParams.has("a"), size: number = u.searchParams.size; log(q, all, has, size);
const can: boolean = URL.canParse("a"), maybe: URL | null = URL.parse("a"); log(can, maybe?.href);
let n = 0; for (const k in u) { const name: string = k; n += name.length; } log(n);
const p = new URLSearchParams("a=1&b=2"), of = [new URLSearchParams(), new URLSearchParams({ a: "1" }), new URLSearchParams([["a", "b"]]), new URLSearchParams(p), new URLSearchParams(new Map([["a", "b"]]))];
for (const [k, v] of p) { const x: string = k, y: string = v; log(x, y); }
p.forEach((v, k, its) => { const x: string = v, y: string = k, z: URLSearchParams = its; log(x, y, z.size); });
for (const o of of) { o.set("k", "v"); o.sort(); o.delete("a"); log(o.toString(), [...o.keys()], [...o.values()], Object.fromEntries(o), String(o)); }
const text = (x: string | URL): string => (typeof x === "string" ? new URL(x) : x).host, name = (x: unknown): string => x instanceof URL ? x.hostname : ""; log(text("a://b"), text(u), name(u), name(1));
const here: URL = pathToFileURL("/a"); log(fileURLToPath(here), here.href.length, existsSync(new URL("./nothing", import.meta.url)), here.href.length);
class Of extends Map<string, URL> { } const m = new Of([["a", u]]); for (const [k, v] of m) log(k, v.host.length);
const { host, searchParams: { size: many } } = u; log(host.length, many + 1);
try { log(new URL("nothing at all")); } catch (e) { log(e instanceof TypeError); }
// (what asks, and what changes something else, leaves the parts as they were)
const w = new URL("https://a/?b=c#x"); if (w.hash === "#x" && w.search === "?b=c") { log(w.host, w.searchParams.get("b"), w.searchParams.size, w.toString(), [...w.searchParams.keys()]); const x: "#x" = w.hash, y: "?b=c" = w.search; log(x, y); }
w.href = "https://a/?b=c#x"; if (w.hash === "#x") { w.searchParams.append("b", "d"); const x: "#x" = w.hash; log(x, w.href); }
w.href = "https://a/?b=c#x"; if (w.hash === "#x") { log(new URL("b", w), new URL(w).host, new URLSearchParams("a").get("a")); const x: "#x" = w.hash; log(x); }
const other: URL = new Address("a://b"), search: URLSearchParams = new Search("a=1"); log(other instanceof URL, search.get("a"), other.host);
