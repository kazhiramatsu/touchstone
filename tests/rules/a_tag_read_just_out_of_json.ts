// The program puts a tag on an object out of JSON. One that has just come out of it, and that nobody has stored into, is as the text says all the same.
export {};
const mark = (o: any): void => { o.kind = "x"; };
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number");
const variable = (t: string): number => { const c: any = JSON.parse(t); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const again = (t: string): number => { const c: any = JSON.parse(t), d = c; if (bad(d)) return 0; if (d.kind === "x") { const n: number = d.n; return n; } return 1; };
const property = (t: string): number => { const w: any = JSON.parse(t), c = w?.one; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const bracketed = (t: string): number => { const w: any = JSON.parse(t), c = w?.["one"]; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const element = (t: string, i: number): number => { const w: any = JSON.parse(t); if (!Array.isArray(w)) return 0; const c = w[i]; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const taken = (t: string): number => { const { one: c } = JSON.parse(t) ?? {}; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const deeper = (t: string): number => { const { two: { c } }: any = JSON.parse(t); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const listed = (t: string): number => { const w: any = JSON.parse(t); if (!Array.isArray(w)) return 0; const [c] = w; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const each = (t: string): number => { const w: any = JSON.parse(t); if (!Array.isArray(w)) return 0; for (const c of w) { if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } } return 1; };
const filtered = (t: string): number[] => { const w: any = JSON.parse(t); return Array.isArray(w) ? w.filter((c) => !bad(c) && c.kind === "x").map((c) => { const n: number = c.n; return n; }) : []; };
const otherwise = (t: string): number => { const c: any = JSON.parse(t) || {}; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const x = '{"kind":"x","n":2}', y = '{"kind":"x"}', z = '{"n":"s"}', w: string = `{"one":${x},"two":{"c":${x}}}`, l: string = `[${x},${y}]`;
const marked = JSON.parse(z);
if (!bad(marked)) mark(marked);
console.log([x, y, z, "1"].map((t) => [variable(t), again(t), otherwise(t)]), property(w), bracketed(w), element(l, 1), taken(w), deeper(w), listed(l), each(l), filtered(l), marked);
