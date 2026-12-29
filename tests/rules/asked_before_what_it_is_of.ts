// as a library
// What a test has found of `e.by` goes for what `e` is after a later test of `e`: the part is then one of those that this has let through.
type Event = { type: "a"; by?: { id: number | string } } | { type: "c"; by?: { id: number; at?: { x: number } } };
export function one(e: Event): number { if (!e.by) return 0; return e.type === "c" ? e.by.at?.x ?? 0 : 1; }
export function two(e: Event): number {
  if (e.by === undefined || typeof e.by.id === "string") return 0;
  if (e.type === "a") return e.by.id;
  if (!e.by.at) return 0;
  return e.by.at.x;
}
export function joined(e: Event): number { if (e.by) { if (e.type === "a") return 1; } else return 0; return e.by.at ? e.by.at.x : 2; }
interface N { kind: "n"; to: { v?: { k: number } } }
interface M { kind: "m"; to: { v?: { k: number; l: number } } }
export function below(xs: (N | M)[]): number { let n = 0; for (const x of xs) { if (!x.to.v) continue; for (let i = 0; i < 3; i++) { if (x.kind === "m") n += x.to.v.l; else n += x.to.v.k; } } return n; }
export function kept(e: Event): number { const has = e.by !== undefined; if (!has) return 0; if (e.type !== "c") return 1; return e.by!.at?.x ?? 0; }
export class Holder { constructor(readonly e: Event) {} at(): number { if (!this.e.by) return 0; switch (this.e.type) { case "c": return this.e.by.at?.x ?? 0; default: return 1; } } }
interface S { kind: "s"; to: { v?: string | number } }
interface T { kind: "t"; to: { v?: string | boolean } }
export function twice(x: S | T): number { if (x.to.v === undefined) return 0; if (typeof x.to.v === "string") return 1; return x.kind === "s" ? x.to.v : 2; }
const c: Event = { type: "c", by: { id: 1, at: { x: 2 } } }, a: Event = { type: "a", by: { id: "s" } }, all: Event[] = [c, a, { type: "a" }];
console.log(all.map(one), all.map(two), all.map(joined), all.map(kept), all.map((e) => new Holder(e).at()), below([{ kind: "n", to: { v: { k: 1 } } }, { kind: "m", to: { v: { k: 1, l: 2 } } }, { kind: "m", to: {} }]), twice({ kind: "s", to: { v: 1 } }), twice({ kind: "t", to: { v: "s" } }));
