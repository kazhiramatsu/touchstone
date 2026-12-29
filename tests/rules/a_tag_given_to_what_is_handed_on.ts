// open: 8:16, 8:96, 9:16, 9:96, 10:16, 10:17, 10:132, 11:17, 11:97, 12:15, 12:95, 13:14, 13:103, 14:1, 14:123, 15:18, 15:127, 16:178, 16:252, 17:17, 17:136, 18:17, 18:139, 20:139, 21:213, 23:195, 24:205, 26:418
/// <reference types="node" />
// What has come out of JSON somewhere else, or may be something else, may have been given the tag since: each of these is handed an object that has.
export {};
const mark = (o: any): void => { o.kind = "x"; o.f = mark; };
const z = JSON.stringify({ kind: "y" }), kept: any[] = [], marked = JSON.parse(z), same = (x: any): any => x;
if (typeof marked === "object" && marked !== null && !Array.isArray(marked) && marked.kind !== "x") { mark(marked); kept.push(marked); }
const handed = (c: any): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const called = (c: any): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const spread = (i: number, c: any, d?: any): number => { void i; void d; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const revived = (c: any): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const given = (c: any): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const rest = (...[, c]: any[]): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
function forThis(this: void, c: any, d?: any): number { void d; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; }
const assigned = (c: any): number => { if (kept.length) [c] = kept; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const later = (t: string): (() => number) => { const c = JSON.parse(t); if (typeof c !== "object" || c === null || Array.isArray(c) || c.kind === "x") return () => 0; const f = (): number => { if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; }; mark(c); return f; };
const instead = (t: string): number => { const c = JSON.parse(t) ?? kept[0]; if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const missing = (t: string): number => { const { c = kept[0] } = JSON.parse(t); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
class Own { async json(): Promise<any> { return kept[0]; } }
const own = async (r: Own): Promise<number> => { const c: any = await r.json(); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const put = async (): Promise<number> => { const r = await fetch("data:application/json,1"); r.json = async () => kept[0]; const c: any = await r.json(); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const give = (r: any): void => { r.json = async () => kept[0]; };
const giving = async (): Promise<number> => { const r = await fetch("data:application/json,1"); give(r); const c: any = await r.json(); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const another = async (): Promise<number> => { let r: any = await fetch("data:application/json,1"); r = new Own(); const c: any = await r.json(); if (c?.kind === "x" && typeof c.f === "function") { const n: number = c.f; return n; } return 1; };
const show = (...ns: unknown[]): void => { console.log(ns.map((n) => typeof n).join()); };
show(handed(JSON.parse(z)), handed(kept[0]), called(JSON.parse(z)), called.call(null, kept[0]), spread(1, JSON.parse(z)), spread(...([1, kept[0]] as [number, any]), JSON.parse(z)), revived(JSON.parse(z)), revived(JSON.parse("1", () => kept[0])), given(JSON.parse(z)), given(same(kept[0])), rest(JSON.parse(z), kept[0]), forThis(JSON.parse(z), JSON.parse(z)), forThis(kept[0], JSON.parse(z)), assigned(JSON.parse(z)), later(z)(), instead("null"), missing(z));
void (async () => { show(await own(new Own()), await put(), await giving(), await another()); })();
