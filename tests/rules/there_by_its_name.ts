// What has been asked for a property by its name has it: with `Object.hasOwn(x, k)`, a method of the name, or that of all objects, which may have a name of its own.
// (`k in x` finds what stands above it, too: here nothing does.)
class Table {
  private readonly rows: Record<string, number[]> = {};
  put(k: string): void { this.rows[k] = [k.length]; }
  size(k: string): number { if (!Object.hasOwn(this.rows, k)) return 0; const row: number[] = this.rows[k]!; return row.length; }
  first(k: string): number { if (this.rows.hasOwnProperty(k)) { const row: number[] = this.rows[k]!; return row[0] ?? 0; } return 0; }
}
const t = new Table(), key = ["a"].join("");
t.put(key);
console.log(t.size(key), t.size("b"), t.first(key));
const o: Record<string, number> = {}; o[key] = 1;
if (Object.prototype.hasOwnProperty.call(o, key)) { const n: number = o[key]!; console.log(n); }
const has = (x: object, k: string): boolean => Object.hasOwn(x, k);
if (has(o, key)) { const n: number = o[key]!; console.log(n); }
if (!Object.hasOwn(o, "b")) o["b"] = 2;
const { hasOwn } = Object, own = Object.prototype.hasOwnProperty;
if (hasOwn(o, key)) { const n: number = o[key]!; console.log(n); }
if (own.call(o, key)) { const n: number = o[key]!; console.log(n); }
const filled: Record<string, number> = {};
if (!hasOwn(filled, key)) filled[key] = 5;
const either: number = filled[key]!;
const bare: Record<string, number> = Object.create(null); bare[key] = 3;
if (key in bare) { const n: number = bare[key]!; console.log(either, n); }
const some: { a?: number } = {}; if (process.argv.length > 0) some.a = 4;
if (Object.hasOwn(some, "a")) { const n: number = some.a!; console.log(n); }
if (some.hasOwnProperty("a")) { const n: number = some.a!; console.log(n); }
if ("a" in some) { const n: number = some.a!; console.log(n); }
export {};
