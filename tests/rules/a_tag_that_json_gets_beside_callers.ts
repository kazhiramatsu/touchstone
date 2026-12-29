// open: 9:99
// as a library
// Callers hand over nothing that came out of JSON here. What this module hands to a function that they call too has to have come from there just now.
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number") || (c.sort === "x" && typeof c.n !== "number");
const kept: any[] = [];
export const keep = (t: string): boolean => { const c = JSON.parse(t); if (bad(c)) return false; if (c.kind !== "x") c.kind = "x"; if (c.sort !== "x") c.sort = "x"; kept.push(c); return true; };
export const from = (c: any): number => { if (bad(c)) return 0; if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
export const parsed = (t: string): number => from(JSON.parse(t));
export const other = (c: any): boolean => { if (bad(c)) return false; if (c.sort === "x") { const n: number = c.n; void n; } return true; };
export const read = (t: string): boolean => bad(JSON.parse(t)) || other(kept[0]);
