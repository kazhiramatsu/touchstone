// What a test says of a private field holds behind it as of any other: only the class can change it.
class Counter {
  #n: number | undefined; #o: { t?: string } = {}; static #all: Counter | undefined;
  get #name(): string | undefined { return this.#o.t; }
  next(): number { if (this.#n === undefined) this.#n = 0; const n: number = this.#n; this.#n = n + 1; return n; }
  now(): number { if (!this.#n) return 0; console.log("some"); const n: number = this.#n; return n; }
  same(o: Counter): number { if (o.#n !== undefined) { const n: number = o.#n; return n; } return -1; }
  called(): string { if (this.#o.t === undefined) this.#o.t = "?"; const t: string = this.#o.t; if (this.#name !== undefined) { const t: string = this.#name; return t; } return t; }
  static one(): Counter { if (!Counter.#all) Counter.#all = new Counter(); const c: Counter = Counter.#all; return c; }
}
const c = new Counter(); console.log(c.next(), c.next(), c.now(), c.same(new Counter()), c.called(), Counter.one().next());
export {};
