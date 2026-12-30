// open: 17:34, 18:35, 19:35
// as a library
// Whoever calls a module may hand back what it has read out of a text of JSON, or a part of that, to one of its guards. If the module changes none of that, it is as any that they
// have made themselves.
export interface User { name: string; home: { street: string }; tags: string[] }
const isText = (x: unknown): x is string => typeof x === "string";
export function isUser(x: any): x is User { return typeof x?.name === "string" && typeof x.home?.street === "string" && Array.isArray(x.tags) && x.tags.every(isText); }
export const user = (s: string): User => { const v: unknown = JSON.parse(s); if (isUser(v)) return v; throw new Error("no user"); };
export interface Point { x: number; y: number }
export const isPoint = (p: unknown): p is Point => typeof p === "object" && p !== null && "x" in p && typeof p.x === "number" && "y" in p && typeof p.y === "number";
export const isPath = (p: unknown): p is Point[] => Array.isArray(p) && p.every(isPoint);
export const isCoded = (x: any): x is { home: { code: string } } => typeof x?.home?.code === "string";
export const box = { put(e: any): void { if (e?.kind === "point" && typeof e.p?.x === "number") this.last = e.p.x; }, last: 0 };
export class Reader { read(s: string): unknown { return JSON.parse(s); } isEnd(x: any): x is { end: true } { return x?.end === true; } }
export function depth(t: any): number { return typeof t === "object" && t !== null && typeof t.n === "number" ? t.n + depth(t.below) : 0; }
// (these say too much)
export const isSized = (x: any): x is { title: string; size: number } => typeof x?.title === "string";
export const isPlaced = (x: any): x is { home: { street: string; no: number } } => typeof x?.home?.street === "string";
export const areTexts = (x: any): x is string[] => Array.isArray(x) && x.length > 0;

const r = new Reader(), all = r.read('{ "name": "a", "home": { "street": "b", "code": "c" }, "tags": ["d"], "more": [{ "end": true }, { "x": 1, "y": 2 }], "n": 1, "below": { "n": 2 } }') as any;
console.log(isUser(all), isUser(all.home), isPoint(all.more[1]), isPoint(all), isPath(all.more), isPath([all.more[1]]), isCoded(all), r.isEnd(all.more[0]), depth(all), depth(all.below));
box.put({ kind: "point", p: { x: 3 } });
console.log(box.last, user('{ "name": "a", "home": { "street": "b" }, "tags": [] }').home.street, isSized(all), isPlaced(all), areTexts(all.more));
