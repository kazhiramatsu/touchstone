// open: 6:40, 6:67, 6:67, 8:101, 8:101, 9:121, 9:121
// A test of `x.a.k` says nothing of the x where `a` is a getter's, which gives another object each time.
interface Within { a: { k: string } }
let turn = 0;
const x: any = { get a(): any { return turn++ % 2 ? { k: 5 } : { k: "s" }; } };
if (typeof x.a.k === "string") { const w: Within = x; console.log(w.a.k); }
const m: any = new Map<string, any>([["a", { k: 5 }]]);
if (typeof m.get("a").k !== "string") { const w: { get(k: string): { k: string } } = m; console.log(w.get("a").k); }
if (m instanceof Map && typeof m.get("a").k !== "string") { const w: { get(k: string): { k: string } } = m; console.log(w.get("a").k); }
