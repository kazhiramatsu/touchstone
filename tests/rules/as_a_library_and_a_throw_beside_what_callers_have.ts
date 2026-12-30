// open: 4:1, 6:3, 6:34, 6:78, 6:78, 6:84, 6:96, 7:56, 7:61, 7:130
// as a library
// What callers throw themselves they could have shown in any case: a `throw` in the module says nothing of what they have.
export class Things {
  private things = new Map<number, { a: number; b?: string }>(); private next = 1;
  add(b: string): number { const it = { a: this.next++, b }; this.things.set(it.a, it); return it.a; }
  change(id: number, by: { b?: string }): void { const it = this.things.get(id); if (!it) throw new Error("none"); Object.assign(it, by); }
  count(): number { return this.next - 1; }
}

const it = new Things(); it.change(it.add("a"), { b: "c" }); console.log(it.count());
try { it.change(9, {}); } catch (e) { console.log(e instanceof Error); }
