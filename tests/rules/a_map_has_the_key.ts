// What a map has been asked for by `has` it gives, and what has been put there, until something is taken out of it.
class Groups {
  private readonly groups = new Map<string, number[]>();
  add(k: string, v: number): void { if (!this.groups.has(k)) this.groups.set(k, []); const g: number[] = this.groups.get(k)!; g.push(v); }
  size(k: string): number { return this.groups.has(k) ? this.groups.get(k)!.length : 0; }
  all(): number { let n = 0; for (const k of this.groups.keys()) { const g: number[] = this.groups.get(k)!; n += g.length; } return n; }
}
const g = new Groups(); g.add("a", 1); g.add("a", 2); g.add("b", 3); console.log(g.size("a"), g.size("c"), g.all());
const m = new Map<string, number>(), k = ["a"].join(""), has = (m: Map<string, number>, k: string): boolean => m.has(k);
if (!m.has(k)) m.set(k, 1);
{ const n: number = m.get(k)!; console.log(n); }
if (m.has("b")) { const n: number = m.get("b")!; console.log(n); }
m.set("b", 2); m.set("c", 3);
{ const n: number = m.get("b")!; console.log(n); }
if (has(m, k)) { const n: number = m.get(k)!; console.log(n); }
for (const [k] of m) { m.set("d", 4); const n: number = m.get(k)!; console.log(n); }
for (const [k, v] of m.entries()) { const n: number = m.get(k)! + v; console.log(n); }
const w = new WeakMap<object, number>(), o = {}; w.set(o, 1);
{ const n: number = w.get(o)!; console.log(n); }
const some = new Map<string, number | undefined>(); some.set(k, undefined); some.set("b", 1);
if (some.get("b") !== undefined) { const n: number = some.get("b")!; console.log(n); }
export {};
