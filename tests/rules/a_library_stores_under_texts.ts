// open: 4:1, 12:3, 12:82, 14:1, 14:1, 14:139
// as a library
// What a class keeps to itself has nothing under its names but what the class puts there, whatever names its callers tell it.
export class Config {
  private readonly options: Record<string, string> = {}; private readonly meta: { name?: string } = {}; private readonly lists: Record<string, number[]> = {};
  private readonly seen: Record<string, number> = {}; private readonly items: Record<string, { n: number }> = {}; readonly shown: { name?: string } = {};
  set(k: string, v: string): string { this.meta.name = k; this.options[k] = v; const n: string = this.meta.name; return n; }
  add(k: string, v: number): void { this.lists[k] = [v]; this.lists[k]!.push(v); }
  count(k: string, j: string): number { if (typeof this.seen[k] !== "number") return 0; this.options[j] = "s"; const n: number = this.seen[k]; return n; }
  see(k: string): void { this.seen[k] = 1; }
  item(k: string, v: { n: number }): string { this.meta.name = k; this.items[k] = v; const n: string = this.meta.name; return n; }
  show(k: string, then: () => void): string { this.shown.name = k; then(); const n: string = this.shown.name; return n; }
}
export function put(o: { name?: string }, d: Record<string, number | undefined>, k: string): string { o.name = k; d[k] = undefined; const n: string = o.name; return n; }
