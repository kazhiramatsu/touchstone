// Where something came from is asked once, though it be declared with something that reads it, which throws.
export {};
const mark = (o: any): void => { o.kind = "x"; };
const bad = (c: any): boolean => typeof c !== "object" || c === null || Array.isArray(c) || (c.kind === "x" && typeof c.n !== "number");
const deep = (t: string): number => {
  const c = JSON.parse(t);
  try { const { next: c } = c; if (!bad(c) && c.kind === "x") { const n: number = c.n; return n; } } catch { if (!bad(c)) mark(c); }
  return 0;
};
console.log(deep('{"kind":"x","n":2,"next":{"kind":"x","n":3}}'), deep('{"kind":"x","n":"s"}'));
