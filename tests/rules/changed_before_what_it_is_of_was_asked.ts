// open: 5:104, 6:109, 7:110, 8:1, 8:1, 9:1, 9:1, 10:131, 11:151, 14:114, 16:100
// as a library
// What `e.by` was found to be ends where something may put another thing there, whatever `e` is asked for after that. And what another thing is asked for says nothing of it.
type Event = { type: "a"; by?: { id: number } } | { type: "c"; by?: { id: number; at: { x: number } } };
export function taken(e: Event): number { if (!e.by) return 0; delete e.by; if (e.type === "c") return e.by.at.x; return 1; }
export function run(e: Event, f: () => void): number { if (!e.by) return 0; f(); if (e.type === "c") return e.by.at.x; return 1; }
export function another(e: Event, y: Event): number { if (!e.by) return 0; e = y; if (e.type === "c") return e.by!.at.x; return 1; }
export function of(e: Event, y: Event): number { if (!e.by) return 0; if (y.type === "c") return (e as any).by.at.x; return 1; }
export function not(e: Event): number { if (!e.by) return 0; if (e.type === "c") return 1; return (e.by as any).at.x; }
export function kept(e: Event): number { const has = e.by !== undefined; delete e.by; if (!has) return 0; return e.type === "c" ? e.by!.at.x : 1; }
export function last(e: Event, f: () => void): number { const has = e.by !== undefined; if (e.type !== "c") return 0; if (!has) return 0; f(); return e.by!.at.x; }
interface N { kind: "n"; to: { v?: { k: number } } }
interface M { kind: "m"; to: { v?: { k: number; l: number } } }
export function moved(x: N | M, y: M): number { if (!x.to.v) return 0; if (x.kind === "m") { x.to = y.to; return x.to.v!.l; } return x.to.v.k; }
class E { type: "a" | "c" = "a"; private n = 0; get by(): { x: number } | undefined { return this.n++ % 2 ? { x: 1 } : undefined; } }
export function got(): number { const e = new E(); if (!e.by) return 0; if (e.type === "a") return e.by!.x; return 1; }
