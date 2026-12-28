// What a test or a store has said of `x[k]` is known where the same is read again, for as long as nothing is stored there: k is a variable that nobody
// assigns again.
const table: Record<string, number | undefined> = {}, lists: Record<string, string[] | undefined> = { a: undefined };
function tested(k: string): number { if (table[k] !== undefined) return table[k]; return 0; }
function stored(k: string): number { if (table[k] === undefined) table[k] = 1; return table[k]; }
function always(k: string): number { const o: Record<string, number | undefined> = {}; o[k] = 2; return o[k]; }
function counts(all: readonly string[]): number { let n = 0; for (const k of all) { if (table[k]) n += table[k]; const at = table[k]; if (at) n += at; } return n; }
function byNumber(xs: (number | undefined)[], i: number): number { if (xs[i] !== undefined) return xs[i]; xs[i] = 3; return xs[i]; }
function joined(k: string, more: string): string[] { if (lists[k]) { const own = more.trim(); lists[k].push(own); return lists[k]; } return []; }
class Kept {
  private readonly all: Record<string, string | undefined> = {}; last = "";
  get(k: string): string { if (this.all[k] === undefined) return ""; this.last = k; return this.all[k]!; }
  put(k: string, v: string): void { this.all[k] = v; }
}
const isText = (v: unknown): v is string => typeof v === "string";
function part(o: { a: string | number; b: string | number }, k: "a" | "b"): string { if (isText(o[k])) return o[k] as string; return `${o[k]}`; }
function deep(o: Record<string, { c?: number } | undefined>, k: string): number { if (o[k]?.c === undefined) return 0; return o[k]!.c!; }
lists.b = ["b"]; const kept = new Kept(); kept.put("a", "s");
console.log(tested("a"), stored("a"), tested("a"), always("b"), counts(["a", "b"]), byNumber([], 0), byNumber([1], 0), joined("a", " x"), joined("b", " x"), kept.get("a"), kept.get("b"), part({ a: "a", b: 1 }, "a"), part({ a: "a", b: 1 }, "b"), deep({ a: { c: 1 }, b: { } }, ["a"].join("")));
export {};
