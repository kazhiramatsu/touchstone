// The program puts one tag on what comes out of JSON. The others that it asks for are still what the text of JSON says.
export {};
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number") || (c.kind === "z" && typeof c.s !== "string");
const kept: any[] = [];
const keep = (t: string): boolean => { const c = JSON.parse(t); if (bad(c)) return false; if (c.kind === undefined) c.kind = "z"; kept.push(c); return true; };
const of = (c: any): number => { if (c.kind === "x") { const n: number = c.n; return n; } return 1; };
console.log(keep('{"kind":"x","n":2}'), keep('{"n":"s"}'), keep('{"kind":"x"}'), kept.map(of));
