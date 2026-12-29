// as a library
// Those that call the module are no code of which nobody knows anything, whatever methods what they hand over has.
export class Kept {
  private readonly all = new Map<string, unknown>();
  set(k: string, v: unknown): void { this.all.set(k, v); }
  texts(k: string): string[] { const v = this.all.get(k); return Array.isArray(v) ? v.map((x) => String(x)) : []; }
  day(k: string): number { const v = this.all.get(k); return v instanceof Date ? v.getTime() : 0; }
  size(x: unknown): string { if (x instanceof Map) return x.size.toFixed(); return x instanceof Error ? x.message : ""; }
}
export function run(f: () => void): string { try { f(); return ""; } catch (e) { return e instanceof Error ? e.name : ""; } }
