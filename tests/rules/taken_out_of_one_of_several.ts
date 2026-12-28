// What stands in one of several kinds of object says by one of its parts what the others are, also where a pattern has given each of them a name.
type Act = { kind: "a"; payload: number } | { kind: "b"; payload: string } | { kind: "c"; payload: boolean[] };
function f({ kind, payload }: Act): string { if (kind === "a") return payload.toFixed(1); if (kind !== "b") return payload.join(); return payload.trim(); }
function g(a: Act): number { const { kind, payload: p } = a; switch (kind) { case "a": return p; case "b": return p.length; default: return p.filter(Boolean).length; } }
function h(acts: Act[]): number { let n = 0; for (const { payload, kind } of acts) { const is = kind === "a"; if (is) n += payload; else if (kind === "b") n += payload.length; } return n; }
const later = ({ kind, payload }: Act): (() => number) => { if (kind === "a") return () => payload; return () => (kind === "b" ? payload.length : 0); };
const some: Act[] = [{ kind: "a", payload: 1 }, { kind: "b", payload: " x" }, { kind: "c", payload: [true, false] }, { kind: "a", payload: NaN }];
console.log(some.map(f).join(), some.map(g).join(), h(some), some.map((a) => later(a)()).join());
// by whether it is there, is true, or of some type
type Got = { data: number; error?: undefined } | { data?: undefined; error: Error };
const get = (n: number): Got => (n > 0 ? { data: n } : { error: new Error("none") });
function byTruth(n: number): number { const { data, error } = get(n); if (error) return error.message.length; return data; }
function byThere(n: number): number { const { data, error } = get(n); if (error !== undefined) throw error; return data; }
function byData(n: number): number { const { data, error } = get(n); return data != null ? data : error.message.length; }
function byType(n: number): number { const { data, error } = get(n); return typeof data === "number" ? data : error.message.length; }
function byKind(n: number): number { const { data, error } = get(n); switch (typeof data) { case "number": return data; default: return (error as Error).message.length; } }
type Done = { ok: true; value: { n: number } } | { ok: false; value: { s: string } };
function done<T extends Done>({ ok, value }: T): string { return ok ? value.n.toFixed() : value.s; }
console.log(byTruth(1), byTruth(0), byThere(2), byData(0), byType(3), byType(0), byKind(4), byKind(0), done({ ok: true, value: { n: 1 } }), done({ ok: false, value: { s: "s" } }));
// a number of what stands there
type Level = { level: 1; of: string } | { level: 5; of: number };
function high({ level, of }: Level): number { if (level > 3) return (of as number) + 1; return (of as string).length; }
// a tuple does it by its elements, with names and without
type Pair = ["n", number] | ["s", string];
function first(t: Pair): number { if (t[0] === "n") return t[1]; return t[1].length; }
function named(t: Pair): number { const [k, x] = t; return k === "n" ? x : x.length; }
function rest(...[k, x]: Pair): number { if (k === "n") return x; return x.length; }
function each(ts: Pair[]): number { let n = 0; for (const [k, x] of ts) n += k === "s" ? x.length : x; return n; }
console.log(high({ level: 1, of: "s" }), high({ level: 5, of: 1 }), first(["n", 1]), first(["s", "x"]), named(["n", 2]), named(["s", ""]), rest("n", 1), rest("s", "x"), each([["n", 1], ["s", "x"]]));
export {};
