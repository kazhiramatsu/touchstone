// open: 34:79, 34:108, 35:77, 35:106, 36:114, 36:141, 37:112, 37:141, 38:161, 38:202
// What `every` says of a list that has just come out of JSON: of all its elements, by itself or under a name.
export {};
const on = (text: string): any => JSON.parse(process.argv.length > 9 ? "null" : text), no = (): never => { throw new Error("no"); };
const isText = (x: unknown): x is string => typeof x === "string";
const tags = (text: string): string[] => { const v: unknown = JSON.parse(text); if (!Array.isArray(v) || !v.every(isText)) return no(); return v; };
console.log(tags('["a", "b"]').map((t) => t.length), tags("[]").length);
try { tags('["a", 1]'); } catch (e) { console.log("not all are texts"); }
// (written where it is asked, and with a variable for the answer)
const numbers = (text: string): number[] => { const v = JSON.parse(text), all = Array.isArray(v) && v.every((x: unknown) => typeof x === "number"); return all ? v : []; };
console.log(numbers("[1, 2]").map((n) => n + 1), numbers('["a"]').length);
// (objects, of which something is asked in turn)
interface Item { id: number; at: string | null }
const isItem = (x: any): x is Item => typeof x?.id === "number" && (x.at === null || typeof x.at === "string");
const items = (text: string): Item[] => { const v: unknown = JSON.parse(text); return Array.isArray(v) && v.every(isItem) ? v : []; };
for (const { id, at } of items('[{ "id": 1, "at": null }, { "id": 2, "at": "a" }]')) console.log(id + 1, at?.length);
// (under a name, and under a name of what stands under one)
const under = (text: string): { items: Item[] } => { const v = JSON.parse(text); if (!v || typeof v !== "object" || !Array.isArray(v.items) || !v.items.every(isItem)) return no(); return v; };
for (const { id } of under('{ "items": [{ "id": 1, "at": null }] }').items) console.log(id + 1);
const within = (text: string): { data: { list: number[] } } => { const v = JSON.parse(text); if (v && typeof v === "object" && v.data && Array.isArray(v.data.list) && v.data.list.every((i: any) => typeof i === "number")) return v; return no(); };
console.log(within('{ "data": { "list": [1, 2] } }').data.list.map((n) => n + 1));
// (a function that asserts it)
function check(v: unknown): asserts v is string[] { if (!Array.isArray(v) || !v.every(isText)) throw new TypeError("texts"); }
{ const v: unknown = JSON.parse(process.argv.length > 9 ? "[1]" : '["a"]'); check(v); console.log(v.map((t) => t.length)); }
// (lists in a list)
const rows = (text: string): string[][] => { const v: unknown = JSON.parse(text); return Array.isArray(v) && v.every((r) => Array.isArray(r) && r.every(isText)) ? v : []; };
console.log(rows('[["a"], []]').map((r) => r.map((t) => t.length)));
// (what is a list all the same, though not of texts)
const some = (text: string): unknown[] => { const v: unknown = JSON.parse(text); if (!Array.isArray(v)) return no(); return v.every(isText) ? v.map((t) => t.length) : v; };
console.log(some('["a"]'), some('["a", 1]'));
const held = (text: string): { a: unknown[] } => { const v = JSON.parse(text); if (!v || typeof v !== "object" || !Array.isArray(v.a)) return no(); if (!v.a.every(isText)) console.log("not all are texts"); return v; };
console.log(held('{ "a": ["a"] }').a, held('{ "a": [1] }').a);
// (and what is not asked for is not said: the names are others, and one of the elements is enough)
{ const v = on('["a", 1]'); if (Array.isArray(v) && !v.every(isText)) { const s: string[] = v; console.log(s.length); } }
{ const v = on('["a", 1]'); if (Array.isArray(v) && v.some(isText)) { const s: string[] = v; console.log(s.length); } }
{ const v = on('[{ "id": 1 }]'); if (Array.isArray(v) && v.every((x: any) => typeof x?.id === "number")) { const s: Item[] = v; console.log(s.length); } }
{ const v = on('["a", 1]'); if (Array.isArray(v) && v.every((x, i) => i > 0 || typeof x === "string")) { const s: string[] = v; console.log(s.length); } }
{ const v = JSON.parse(process.argv.length > 9 ? "null" : '{ "a": ["a"], "b": [1] }'); if (Array.isArray(v?.a) && v.a.every(isText)) { const s: string[] = v.a, t: string[] = v.b; console.log(s.length, t.length); } }
