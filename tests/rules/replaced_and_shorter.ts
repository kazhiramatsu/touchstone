// open: 4:63, 4:78
class F { constructor(readonly path: string) {} }
function replaced(all: F[], file: F): F[] { const files = all.slice(); for (let i = all.length - 1; i > 0; i--) { files.length = 0; files[i] = file; } return files; }
export function sum(all: F[]): number { let n = 0; for (const f of all) n += f.path.length; return n; }
try { sum(replaced([new F("a"), new F("b")], new F("a"))); } catch { /* */ }
