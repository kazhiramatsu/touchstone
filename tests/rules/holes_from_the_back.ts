export function trimmed(all: string[]): string[] {
  for (let i = all.length - 1; i >= 0; i--) { const t = all[i].trimEnd(); if (t !== "") { all[i] = t; break; } }
  return all;
}
export function mapped(all: readonly string[]): string[] { const out = all.slice(); for (let i = 0; i < all.length; i++) out[i] = all[i] + "!"; return out; }
export function sum(all: string[]): number { let n = 0; for (const t of all) n += t.length; return n; }
sum(trimmed(["a ", "", "b "])); sum(mapped(["a", "b"]));
