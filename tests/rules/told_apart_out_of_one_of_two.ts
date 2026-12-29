// What JSON gives where it is one of two things is looked into as what it gives alone.
export {};
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number");
const nullish = (t: string): number => { const c = JSON.parse(t) ?? {}; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const falsy = (t: string): number => { const c = JSON.parse(t) || {}; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const truthy = (t: string): number => { const c = t && JSON.parse(t); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const either = (t: string, u: string): number => { const c = t ? JSON.parse(t) : JSON.parse(u); if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const listed = (t: string): number => { const w = JSON.parse(t); if (!Array.isArray(w)) return 0; const [, c] = w; if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
const x = '{"kind":"x","n":2}', y = '{"kind":"x"}';
console.log([x, y].map((t) => [nullish(t), falsy(t), truthy(t), either("", t), listed(`[1,${t}]`)]), truthy(""));
