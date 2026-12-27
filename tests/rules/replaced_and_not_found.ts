// open: 4:63, 4:78
class F { constructor(readonly path: string) {} }
function replaced(all: F[], file: F, n: number): F[] { const files = all.slice(); files[n] = file; return files; }
export function sum(all: F[]): number { let n = 0; for (const f of all) n += f.path.length; return n; }
try { sum(replaced([new F("a")], new F("a"), 3)); } catch { /* */ }
