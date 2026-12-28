// as a library
// What stands under a text that whoever calls hands over is what the program has put there, once it has been asked for.
export class Items {
  private readonly items: Record<string, number[]> = {};
  put(k: string): void { this.items[k] = []; }
  get(k: string): number[] | undefined { return Object.hasOwn(this.items, k) ? this.items[k] : undefined; }
  size(k: string): number { if (!Object.hasOwn(this.items, k)) return 0; return this.items[k]!.length; }
}
