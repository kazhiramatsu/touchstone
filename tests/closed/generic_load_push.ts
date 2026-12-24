// T14: the common deserializer `load<T>(text): T { return JSON.parse(text) as T; }` with a class for T:
// the class stays stable, a plain object stands behind it, and a push through the proven field writes where
// the class's layout says the array is.
class Config {
  names: string[] = [];
  level: number = 0;
  add(n: string): number { this.names.push(n); return this.names.length; }
}
function load(text: string): Config { const data: unknown = JSON.parse(text); const c = new Config(); if (typeof data === "object" && data !== null) { const lv = (data as { level?: unknown }).level; if (typeof lv === "number") c.level = lv; const ns = (data as { names?: unknown }).names; if (Array.isArray(ns)) for (const n of ns) if (typeof n === "string") c.names.push(n); } return c; }
function addTo(c: Config, n: string): number {
  let r = 0;
  for (let i = 0; i < 1; i++) { c.names.push(n); r = c.names.length; }
  return r;
}
function attempt(f: () => unknown): string {
  try { return String(f()); } catch (e) { return String(e).split(":")[0] ?? ""; }
}
const c = load('{"names":["a","b"],"level":3}');
console.log(new Config().add("x"), attempt(() => addTo(c, "c")), attempt(() => addTo(c, "d")), c.names.join());
