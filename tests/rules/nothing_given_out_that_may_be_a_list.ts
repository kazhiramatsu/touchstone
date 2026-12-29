// as a library
// The module gives nothing out by a type that tells of no list: what callers hand over by one has none of its lists.
const f = (c: any): number => { if (Array.isArray(c)) return 0; const m = new Map<string, any>([["a", c]]); m.get("a").kind = "x"; return c.kind === "x" ? 1 : 2; };
void f(JSON.parse("{}"));
export {};
