// A store under a name that is made as the program runs changes what it stores into, and nothing that is known of another thing.
class Tables {
  counts: Record<string, number> = {}; seen: Record<string, number> = {}; info: { name?: string } = {}; xs: number[] = [1, 2]; last: string | undefined = undefined;
  counted(k: string, j: string): number { if (typeof this.counts[k] !== "number") return 0; this.seen[j] = 1; const n: number = this.counts[k]; return n; }
  named(k: string): string { this.info.name = "x"; this.seen[k] = 1; const n: string = this.info.name; return n; }
  told(k: string): string { if (this.info.name === undefined) return ""; this.seen[k] = 1; const n: string = this.info.name; return n; }
  one(k: string): string { this.last = k; this.seen[k] = 1; const n: string = this.last; return n; }
  sum(k: string): number { let s = 0; for (let i = 0; i < this.xs.length; i++) { const x: number = this.xs[i]!; s += x; this.seen[k + i] = x; } return s; }
  read(k: string): string { if (this.info.name === undefined) return ""; const c: unknown = this.seen[k]; const n: string = this.info.name; return c ? n : ""; }
  put(k: string): void { this.counts[k] = 1; }
  many(ks: string[]): string { this.info.name = "y"; for (const k of ks) this.put(k); const n: string = this.info.name; return n; }
}
const t = new Tables(), k = ["counts"].join(""); t.put(k);
console.log(t.counted(k, "a"), t.named(["name"].join("")), t.told(k), t.read(k), t.one(["last"].join("")), t.sum(k), t.many([k, "b"]));
function listed(xs: number[], d: Record<string, number>, k: string): number { let s = 0; for (let i = 0; i < xs.length; i++) { d[k] = i; const n: number = xs[i]!; s += n; } return s; }
function kept(o: { a?: string }, d: Record<string, number>, k: string): string { if (o.a === undefined) return ""; d[k] = 1; const n: string = o.a; return n; }
console.log(listed([1, 2, 3], {}, ["length"].join("")), kept({ a: "a" }, {}, ["a"].join("")), kept({}, {}, "b"));
export {};
