// open: 7:1, 7:137, 8:1, 8:127, 9:1, 9:79, 9:146, 10:1, 10:103, 11:1, 11:102, 11:123, 12:1, 12:135, 12:157, 12:157, 13:1, 13:137, 13:159, 13:159, 20:1, 20:92, 21:1, 21:94, 22:1, 22:94, 23:1, 23:100, 24:1, 24:98, 25:1, 25:98, 28:117, 32:49, 33:50, 37:1, 37:115, 37:135, 38:1, 38:202, 38:231, 39:1, 39:151, 39:173, 39:173, 40:1, 40:159, 40:180, 41:1, 41:217, 41:238, 42:1, 42:114, 45:1, 45:100, 46:1, 46:98
// What is asked of what `JSON.parse` gives says nothing of what has been changed since, of what is not asked, or of another thing.
interface Named { name: string }
interface Within { a: { k: string } }
const text = (s: string): string => s + " ";
function isNamed(x: any): x is Named { return typeof x === "object" && x !== null && typeof x.name === "string"; }
function changed(s: string): string { const v = JSON.parse(text(s)); if (!isNamed(v)) return ""; const w = v as any; w.name = 5; return v.name; }
function taken(s: string): string { const v = JSON.parse(text(s)); if (!isNamed(v)) return ""; delete (v as any).name; return v.name; }
function other(s: string, t: string): string { const v = JSON.parse(text(s)), w: Named = JSON.parse(text(t)); if (!isNamed(v)) return ""; return w.name; }
function another(s: string): number { const v = JSON.parse(text(s)); if (!isNamed(v)) return 0; const n: number = (v as any).size; return n; }
function turned(s: string): string { const v = JSON.parse(text(s)); if (isNamed(v)) return ""; const w: Named = v; return w.name; }
function within(s: string): string { const v = JSON.parse(text(s)); if (typeof v?.a?.k !== "string") return ""; v.a = { k: 5 }; const w: Within = v; return w.a.k; }
function deeper(s: string): string { const v = JSON.parse(text(s)), a = v.a; if (typeof v?.a?.k !== "string") return ""; a.k = 5; const w: Within = v; return w.a.k; }
function put(x: any): asserts x is Named { x = { name: "s" }; if (typeof x.name !== "string") throw new Error("no"); }
function gone(x: any): asserts x is Named { if (typeof x.name !== "string") throw new Error("no"); delete x.name; }
function read(x: any): asserts x is Named { const name = x.name; x.name = 5; if (typeof name !== "string") throw new Error("no"); }
function some(x: any, how: boolean): asserts x is Named { if (how) return; if (typeof x.name !== "string") throw new Error("no"); }
function caught(x: any): asserts x is Named { try { if (typeof x.name !== "string") throw new Error("no"); } catch { } }
function rounds(x: any): asserts x is Named { for (const y of [x]) { if (typeof y.name !== "string") return; } if (typeof x.name !== "string") return; }
function byPut(s: string): string { const v: unknown = JSON.parse(text(s)); put(v); return v.name; }
function byGone(s: string): string { const v: unknown = JSON.parse(text(s)); gone(v); return v.name; }
function byRead(s: string): string { const v: unknown = JSON.parse(text(s)); read(v); return v.name; }
function bySome(s: string): string { const v: unknown = JSON.parse(text(s)); some(v, true); return v.name; }
function byCaught(s: string): string { const v: unknown = JSON.parse(text(s)); caught(v); return v.name; }
function byRounds(s: string): string { const v: unknown = JSON.parse(text(s)); rounds(v); return v.name; }
const good = '{"name":"a","a":{"k":"b"}}', bad = '{"name":5}';
console.log(changed(good), taken(good), other(good, bad), another(good), turned(bad), within(good), deeper(good));
for (const f of [byPut, byRead, bySome, byCaught, byRounds, byGone]) for (const s of [good, bad]) try { console.log(f(s)); } catch { console.log("thrown"); }
class Kept { id: unknown = 1; }
function spoil(x: Kept): number { x.id = "s"; return 1; }
const later = (x: Kept): boolean => { if (typeof x.id !== "number") return false; const y = spoil(x); return y > 0; }, atOnce = (x: Kept): boolean => { if (typeof x.id !== "number") return false; spoil(x); return true; };
const one = new Kept(); if (later(one)) { const n: number = one.id as any; console.log(n); }
const two = new Kept(); if (atOnce(two)) { const n: number = two.id as any; console.log(n); }
const isObject = (x: any): boolean => typeof x === "object" && x !== null && !Array.isArray(x);
interface Four { a: string; b: number; c: boolean; d: string }
function isFour(x: any): x is Four { return typeof x === "object" && x !== null && typeof x.a === "string" && typeof x.b === "number" && typeof x.c === "boolean" && typeof x.d === "string"; }
function four(s: string): string { const v = JSON.parse(text(s)); if (!isObject(v) || isFour(v)) return ""; const w: Four = v; return w.a; }
function first(s: string): string { const v = JSON.parse(text(s)); if (isFour(v)) return v.a; if (isObject(v) && typeof v.b === "number" && typeof v.c === "boolean" && typeof v.d === "string") { const w: { a: string } = v; return w.a; } return ""; }
function inside(s: string): string { const v = JSON.parse(text(s)); if (!isObject(v) || !isObject(v.a) || typeof v.a.k === "string") return ""; const w: Within = v; return w.a.k; }
function perhaps(s: string): string { const v = JSON.parse(text(s)); if (!isObject(v) || v.name !== undefined && typeof v.name !== "string") return ""; const w: Named = v; return w.name; }
function made(s: string): string { const v = JSON.parse(text(s), (k, x) => (k === "name" ? new Date(0) : x)); if (!isObject(v) || typeof v.name === "string") return "none"; console.log(v.name instanceof Date); const w: Named = v; return w.name; }
function unasked(s: string): undefined { const v = JSON.parse(text(s)); if (!isNamed(v)) return undefined; const n: undefined = (v as any).more; return n; }
function renamed(x: any): asserts x is Named { let o = x; o = { name: "s" }; if (typeof o.name !== "string") throw new Error("no"); }
function saying(x: any): asserts x is Named { return isNamed(x) as any; }
function byRenamed(s: string): string { const v: unknown = JSON.parse(text(s)); renamed(v); return v.name; }
function bySaying(s: string): string { const v: unknown = JSON.parse(text(s)); saying(v); return v.name; }
console.log(four('{"a":5,"b":1,"c":true,"d":"a"}'), first('{"a":5,"b":1,"c":true,"d":"a"}'), inside('{"a":{"k":5}}'), perhaps("{}"), made(good), byRenamed(bad), bySaying(bad), unasked('{"name":"a","more":1}'));
