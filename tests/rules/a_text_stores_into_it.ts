// open: 5:3, 5:116, 6:3, 6:128, 9:13, 9:58, 10:122, 12:1, 12:111, 14:1, 14:81, 17:1, 17:111
// What a name that is made as the program runs may be, it may have been: in the same thing, and in what holds that.
class Tables {
  counts: any = {}; more: any = this.counts;
  same(k: string, j: string): number { if (typeof this.counts[k] !== "number") return 0; this.more[j] = "s"; const x: number = this.counts[k]; return x; }
  above(k: string, j: string): number { if (typeof this.counts[k] !== "number") return 0; (this as any)[j] = { a: "s" }; const x: number = this.counts[k]; return x; }
}
const made = (): Tables => { const t = new Tables(); t.counts[["a"].join("")] = 1; return t; };
console.log(made().same(["a"].join(""), ["a"].join("")), made().above(["a"].join(""), ["counts"].join("")));
function cut(xs: number[], d: any, k: string): number { let s = 0; for (let i = 0; i < xs.length; i++) { d[k] = 1; const x: number = xs[i]!; s += x; } return s; }
const xs: number[] = [1, 2]; console.log(cut(xs, xs, ["length"].join("")));
function stored(o: any, d: any, k: string): number { if (typeof o.a !== "number") return 0; d[k] = "s"; const x: number = o.a; return x; }
const o: any = { a: 1 }; console.log(stored(o, o, ["a"].join("")));
function twice(o: any, d: any, k: string): number { o.p.a = 1; d[k] = {}; const x: number = o.p.a; return x; }
const p: any = { p: {} }; console.log(twice(p, p, ["p"].join("")), twice(p, p.p, ["a"].join("")));
const put = (d: any, k: string): void => { d[k] = "s"; };
function through(o: any, d: any, k: string): number { if (typeof o.a !== "number") return 0; put(d, k); const x: number = o.a; return x; }
const q: any = { a: 1 }; console.log(through(q, q, ["a"].join("")));
export {};
