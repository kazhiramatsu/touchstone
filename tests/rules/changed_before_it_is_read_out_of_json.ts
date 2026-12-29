// open: 7:18, 7:231, 8:17, 8:190, 9:16, 9:188, 10:14, 10:193, 11:17, 11:271, 12:17, 12:265, 13:18, 13:125, 13:125, 13:191, 13:206, 14:16, 14:154, 14:154, 14:220, 14:235, 15:15, 15:233, 16:16, 16:222
// What was read out of JSON is as fresh as that only as long as nothing else has been put where it was read, or in its way.
export {};
const mark = (o: any): void => { o.kind = "x"; o.f = mark; };
const z = JSON.stringify({ kind: "y" }), kept: any[] = [], marked = JSON.parse(z);
if (typeof marked === "object" && marked !== null && !Array.isArray(marked) && marked.kind !== "x") { mark(marked); kept.push(marked); }
const property = (t: string): number => { const w = JSON.parse(t); if (typeof w !== "object" || w === null || Array.isArray(w)) return 0; w.one = kept[0]; const c = w.one; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const element = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; w[0] = kept[0]; const c = w[0]; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const listed = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; w[0] = kept[0]; const [c] = w; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const each = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; w.push(kept[0]); for (const c of w) { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } } return 1; };
const stepped = (t: string): number => { const w = JSON.parse(t); if (typeof w !== "object" || w === null || Array.isArray(w)) return 0; w[Symbol.iterator] = function* () { yield kept[0]; }; for (const c of w) { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } } return 1; };
const pattern = (t: string): number => { const w = JSON.parse(t); if (typeof w !== "object" || w === null || Array.isArray(w)) return 0; w[Symbol.iterator] = function* () { yield kept[0]; }; const [c] = w; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const filtered = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; w.push(kept[0]); return w.filter((c) => c?.kind === "x" && typeof c.f === "function").map((c) => { const n: number = c.f; return n; })[0] ?? 1; };
const sifted = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; (w as any).filter = (f: any) => kept.filter(f); return w.filter((c) => c?.kind === "x" && typeof c.f === "function").map((c) => { const n: number = c.f; return n; })[0] ?? 1; };
const taken = (t: string): number => { const w = JSON.parse(t); if (typeof w !== "object" || w === null || Array.isArray(w)) return 0; w.one = kept[0]; const { one: c } = w; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const tagged = (t: string): number => { const c = JSON.parse(t); if (typeof c !== "object" || c === null || Array.isArray(c) || c.kind === "x") return 0; mark(c); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const show = (...ns: unknown[]): void => { console.log(ns.map((n) => typeof n).join()); };
show(property(z), element("[]"), listed("[]"), each("[]"), stepped(z), pattern(z), filtered("[]"), sifted("[]"), taken(z), tagged(z));
