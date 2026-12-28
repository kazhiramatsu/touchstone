// open: 4:57, 5:94, 6:77, 7:88, 8:78, 9:92, 10:121, 11:57, 12:60, 12:120, 13:66, 14:69, 15:54, 16:70, 18:97
// It is taken out by `delete` and `clear`, by whatever function calls these; and what has been put there may be undefined.
const k = ["a"].join(""), fresh = (): Map<string, number> => new Map([["a", 1], ["b", 2]]), say = (x: unknown): void => { console.log(typeof x); };
{ const m = fresh(); if (m.has(k)) { m.delete(k); const n: number = m.get(k)!; say(n); } }
{ const m = fresh(), z = m, drop = (): void => { z.clear(); }; if (m.has(k)) { drop(); const n: number = m.get(k)!; say(n); } }
{ const m = fresh(); if (m.has(k)) { Map.prototype.delete.call(m, k); const n: number = m.get(k)!; say(n); } }
{ const m = fresh(), clear = Map.prototype.clear; if (m.has(k)) { clear.call(m); const n: number = m.get(k)!; say(n); } }
{ const m = fresh(); if (m.has(k)) { [1].forEach(() => m.delete("a")); const n: number = m.get(k)!; say(n); } }
{ const m = new Map<string, number | undefined>([["a", undefined]]); if (m.has(k)) { const n: number = m.get(k)!; say(n); } }
{ const m = new Map<string, number | undefined>([["a", 1]]); if (m.get(k) !== undefined) { m.set("a", undefined); const n: number = m.get(k)!; say(n); } }
{ let m = fresh(); if (m.has(k)) { m = new Map(); const n: number = m.get(k)!; say(n); } }
{ const m = fresh(); if (m.has("a") || m.has("z")) { const n: number = m.get("z")!; say(n); } if (!m.has("z")) { const n: number = m.get("z")!; say(n); } }
{ let j = "a"; const m = fresh(); if (m.has(j)) { j = "z"; const n: number = m.get(j)!; say(n); } }
{ const m = fresh(); for (const k of m.keys()) { m.delete(k); const n: number = m.get(k)!; say(n); } }
{ let m = fresh(); for (const k of m.keys()) { const n: number = m.get(k)!; say(n); m = new Map(); } }
class C { m = fresh(); f(): void { for (const [k] of this.m) { const n: number = this.m.get(k)!; say(n); this.g(); } } g(): void { this.m = new Map(); } }
new C().f();
async function later(m: Map<string, number>): Promise<void> { if (m.has(k)) { await null; const n: number = m.get(k)!; say(n); } }
{ const m = fresh(); later(m); m.clear(); }
export {};
