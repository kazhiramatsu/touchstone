// open: 15:14, 15:21
// as a library
// What callers get of a text of JSON behind `every`: read by a function, asked by one that is exported too, by one that is not, and by one that asserts it.
const no = (): never => { throw new Error("no"); };
export const isText = (x: unknown): x is string => typeof x === "string";
export const tags = (s: string): string[] => { const v: unknown = JSON.parse(s); return Array.isArray(v) && v.every(isText) ? v : []; };
export const items = (s: string): { items: { id: number; at: string | null }[] } => { const v = JSON.parse(s); if (!v || typeof v !== "object" || !Array.isArray(v.items) || !v.items.every((i: any) => typeof i?.id === "number" && (i.at === null || typeof i.at === "string"))) return no(); return v; };
export const within = (s: string): { data: { list: number[] } } => { const v = JSON.parse(s); if (typeof v === "object" && v !== null && typeof v.data === "object" && v.data !== null && Array.isArray(v.data.list) && v.data.list.every((i: any) => typeof i === "number")) return v; return no(); };
export interface User { name: string; tags: string[] }
function isUser(x: any): x is User { return typeof x?.name === "string" && Array.isArray(x.tags) && x.tags.every(isText); }
export const user = (s: string): User => { const v: unknown = JSON.parse(s); return isUser(v) ? v : no(); };
function check(v: unknown): asserts v is string[] { if (!Array.isArray(v) || !v.every(isText)) throw new TypeError("texts"); }
export const checked = (s: string): string[] => { const v: unknown = JSON.parse(s); check(v); return v; };
// (and what is not asked)
export const half = (s: string): { items: { id: number; at: string }[] } => { const v = JSON.parse(s); if (!v || !Array.isArray(v.items) || !v.items.every((i: any) => typeof i?.id === "number")) return no(); return v; };
console.log(tags('["a"]'), items('{ "items": [{ "id": 1, "at": null }] }'), within('{ "data": { "list": [1] } }'), user('{ "name": "a", "tags": ["b"] }'), checked('["a"]'), half('{ "items": [{ "id": 1 }] }'));
