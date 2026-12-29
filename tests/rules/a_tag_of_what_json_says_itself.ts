// The text of JSON says what stands under a tag: nothing is put there afterwards, and nobody asks where the object comes from.
export {};
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.type === "add" && typeof c.n !== "number");
const kept: any[] = [];
const keep = (t: string): boolean => { const c = JSON.parse(t); kept.push(c); return bad(c); };
const of = (c: any): number => { if (bad(c)) return 0; if (c.type === "add") { const n: number = c.n; return n; } return 1; };
console.log(keep('{"type":"add","n":1}'), keep('{"type":"add"}'), keep("1"), kept.map(of));
