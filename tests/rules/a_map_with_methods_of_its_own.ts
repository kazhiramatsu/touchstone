// open: 8:81, 9:70, 10:68, 11:80, 12:134, 13:111, 13:123, 14:87, 14:87, 14:105, 15:151, 16:9, 16:88, 16:108, 16:120, 17:90, 18:107, 18:107, 18:128, 19:143, 20:9, 20:73, 20:93, 20:105, 20:105
// One of its methods may be the program's: that says what it likes, and another thing each time.
const say = (x: unknown): void => { console.log(typeof x); };
class Gives extends Map<string, number> { get(_: string): any { return undefined; } }
class Says extends Map<string, number> { has(_: string): boolean { return true; } }
class Keeps extends Map<string, number> { set(_k: string, _v: number): this { return this; } }
class Goes extends Map<string, number> { *keys(): any { yield "z"; } }
{ const m: Map<string, number> = new Gives([["a", 1]]); if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
{ const m: Map<string, number> = new Says(); if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
{ const m: Map<string, number> = new Keeps(); m.set("a", 1); const n: number = m.get("a")!; say(n); }
{ const m: Map<string, number> = new Goes(); for (const k of m.keys()) { const n: number = m.get(k)!; say(n); } }
{ const m = new Map<string, number>(); (m as any).get = () => undefined; if (m.set("a", 1).has("a")) say(1); if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
{ const m = new Map<string, number>(); (m as any)[["h", "as"].join("")] = () => true; if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
{ const m = new Map<string, number>(); (m as any).keys = () => ["z"]; for (const k of m.keys()) { const n: number = m.get(k)!; say(n); } }
{ let c = 0; const m = new Map<string, number | undefined>(); (m as any).get = () => (c++ % 2 ? undefined : 1); if (m.get("a") !== undefined) { const n: number = m.get("a")!; say(n); } }
{ const m: Map<string, number> = { has: () => true, get: () => undefined } as any; if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
{ const m: Map<string, number> = new Goes([["a", 1]]); for (const k of m.keys()) { const n: number = m.get(k)!; say(n); } }
{ const m = new Map<string, number>([["a", 1]]); (m as any).entries = () => [["z", 1]]; for (const [k] of m.entries()) { const n: number = m.get(k)!; say(n); } }
{ const m = new Map<string, number>([["a", 1]]); (m as any)[Symbol.iterator] = function* () { yield ["z", 1]; }; for (const [k] of m) { const n: number = m.get(k)!; say(n); } }
{ const m: Map<string, number> = new URLSearchParams("a=1") as any; if (m.has("a")) { const n: number = m.get("a")!; say(n); } }
export {};
