// as a library
// Each time that `map` is read it gives a list of a type parameter of its own: they are lists of one type. A list of `unknown` has it too.
export class List<T = unknown> {
  readonly items: T[] = [];
  push(x: T): void { this.items.push(x); }
  map<R = any>(f: (x: T, all: List<T>) => R): List<R> { const all = new List<R>(); for (const x of this.items) all.push(f(x, this)); return all; }
  copy(): List<unknown> { const all = new List(); for (const x of this.items) all.push(x); return all; }
}
export function lengths(xs: List<string>): List<number> { return xs.map((x) => x.length); }
