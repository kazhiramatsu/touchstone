class F { constructor(readonly path: string) {} }
function replaced(all: F[], file: F): F[] { const files = all.slice(); files[files.findIndex((f) => f.path === file.path)] = file; return files; }
export function sum(all: F[]): number { let n = 0; for (const f of all) n += f.path.length; return n; }
sum(replaced([new F("a")], new F("a")));
