// as a library
// A map that the program keeps for itself, asked with keys that whoever calls hands over.
export class Counts {
  readonly #counts = new Map<string, number>();
  private readonly by = new Map<object, string[]>();
  count(k: string): number { if (!this.#counts.has(k)) this.#counts.set(k, 0); const n: number = this.#counts.get(k)!; this.#counts.set(k, n + 1); return n; }
  names(o: object, name: string): string[] { if (this.by.has(o)) { const all: string[] = this.by.get(o)!; all.push(name); return all; } return []; }
}
