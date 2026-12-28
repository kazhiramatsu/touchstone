// open: 8:1, 11:3, 16:1, 17:1, 17:1, 18:1, 18:1, 19:1, 19:1, 20:1, 20:1, 21:1, 21:1, 22:1, 22:1, 24:1, 24:1, 25:1, 29:22, 30:21
// as a library
// A list that somebody hands over has something up to its end, as long as nobody makes it shorter between the test and the read.
export function asked(xs: string[]): string { return xs.length > 0 ? xs[0]! : ""; }
export function each(xs: readonly number[]): number { let s = 0; for (let i = 0; i < xs.length; i++) s += xs[i]!; return s; }
export function last(xs: readonly string[]): string { if (xs.length === 0) return ""; return xs[xs.length - 1]!; }
export function inside(o: { xs: string[] }): string { return o.xs.length > 0 ? o.xs[0]! : ""; }
export class Queue {
  items: string[] = [];
  top(): string { return this.items.length > 0 ? this.items[0]! : ""; }
  after(g: () => void): string { if (this.items.length > 0) { g(); return this.items[0]!; } return ""; }
}
// (a tuple has what its type names, and may have more)
export function first(t: [string, ...number[]]): string { return t[0]; }
export function second(t: readonly [string, number]): number { return t[1]; }
export function named(o: { 0: string }): string { return o[0]; }
export function behind(t: [string, ...string[]]): string { return t[1]!; }
export function perhaps(t: [string, string?]): string { return t[1]!; }
export function bare(xs: string[]): string { return xs[0]!; }
export function called(xs: string[], g: () => void): string { if (xs.length > 0) { g(); return xs[0]!; } return ""; }
export function method(xs: string[], o: { clear(): void }): string { if (xs.length > 0) { o.clear(); return xs[0]!; } return ""; }
export function another(xs: string[], ys: string[]): string { if (xs.length > 0) { ys.pop(); return xs[0]!; } return ""; }
function cut(xs: string[]): void { xs.length = 0; }
export function passed(xs: string[]): string { if (xs.length > 0) { cut(xs); return xs[0]!; } return ""; }
export async function later(xs: string[]): Promise<string> { if (xs.length > 0) { await 1; return xs[0]!; } return ""; }
console.log(asked(["a"]), asked([]), each([1, 2]), last(["a", "b"]), last([]), inside({ xs: ["a"] }), first(["a", 1]), second(["a", 2]), named({ 0: "a" }), named(["a"]));
const q = new Queue(), a = ["a"], b = ["b"], c = ["c"], d = ["d"];
q.items.push("q");
console.log(q.top(), q.after(() => { q.items.pop(); }), behind(["a"]), perhaps(["a"]), bare([]), called(a, () => { a.pop(); }), method(b, { clear() { b.length = 0; } }), another(c, c), passed(["e"]));
void later(d).then((x) => console.log(x));
d.pop();
