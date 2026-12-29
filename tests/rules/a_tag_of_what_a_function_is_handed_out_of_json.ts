/// <reference types="node" />
// Nor has anybody stored into what a function is only ever handed out of a text of JSON, or what a response says that nobody else has.
export {};
const mark = (o: any): void => { o.kind = "x"; };
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number");
const given = (c: any): number => { if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
function declared(i: number, c: any): number { if (bad(c)) return i; if (c.kind === "x") { const n: number = c.n; return n; } return 1; }
const answered = async (u: string): Promise<number> => { const c: any = await (await fetch(u)).json(); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const tested = async (u: string): Promise<number> => { const r = await fetch(u); if (!r.ok || r.status !== 200) return 0; const c: any = await r.json(); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const x = '{"kind":"x","n":2}', y = '{"kind":"x"}', z = '{"n":"s"}', u = "data:application/json,";
const marked = JSON.parse(z);
if (!bad(marked)) mark(marked);
console.log([x, y, z, "1"].map((t) => [given(JSON.parse(t)), declared(3, JSON.parse(t))]), marked);
void (async () => { console.log(await answered(u + x), await answered(u + y), await tested(u + x), await tested(u + z)); })();
