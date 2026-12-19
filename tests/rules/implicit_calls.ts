// open: 6:15, 11:21, 6:15
// An operator that needs a primitive calls `toString` and `valueOf`, with the object for `this`.
class P { id = 0; }
class A extends P { items = [1]; }
class Shows {
  constructor(private p: A) { void this.p; }
  toString(): string { seen.push(this); return "shows"; }
}
class Counts { n = 3; valueOf(): number { seen.push(this); return this.n; } }
const seen: object[] = [];
const s = new Shows(new P() as unknown as A), c = new Counts();
console.log(`${s}`, "" + s, [[s]].join(), String(s), (c as any) * 2, (c as any) < 4, seen.length);
