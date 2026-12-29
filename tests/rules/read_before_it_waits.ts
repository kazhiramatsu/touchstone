// in part: 26:75, 26:105
export {};
// What is waited for, or handed out, has been read by then: only what stands behind it finds what others have done meanwhile.
class Tree {
  left: Tree | null = null; right: Tree | null = null; readonly value: number;
  constructor(value: number) { this.value = value; }
  *[Symbol.iterator](): Generator<number> { if (this.left) yield* this.left; yield this.value; if (this.right) yield* this.right; }
  *trees(): Generator<Tree> { if (this.left) yield this.left; if (this.right) yield* this.right.trees(); }
}
class Once {
  p: Promise<number> | null = null; xs: number[] | null = [1];
  async get(): Promise<number> { if (this.p) return (await this.p) + 1; this.p = Promise.resolve(1); return await this.p; }
  async size(): Promise<number> { if (this.xs) return this.xs.length + (await 1); return 0; }
  async *all(): AsyncGenerator<number> { if (this.xs) yield* this.xs; }
  async *last(): AsyncGenerator<number, number> { if (this.xs) return this.xs.length; return 0; }
}
class Later implements PromiseLike<number> {
  then<A = number, B = never>(f?: ((n: number) => A | PromiseLike<A>) | null, _g?: ((e: unknown) => B | PromiseLike<B>) | null): Promise<A | B> { held.box = null; return Promise.resolve(1).then(f as (n: number) => A); }
}
class Held { box: { later: Later } | null = { later: new Later() }; async *last(): AsyncGenerator<number, number> { if (this.box) return this.box.later; return 0; } }
const t = new Tree(2), o = new Once(), held = new Held();
t.left = new Tree(1); t.right = new Tree(3);
console.log([...t].length, [...t.trees()].length);
o.get().then((x) => o.get().then((y) => { o.p = null; console.log(x + y); }));
o.size().then((n) => console.log(n));
(async () => { for await (const x of o.all()) console.log(x); console.log((await o.last().next()).done, (await held.last().next()).done); o.xs = null; })();
