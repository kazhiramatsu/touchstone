const log: string[] = [];
function tried(xs: readonly string[]): number { const start = log.length; for (const x of xs) log.push(x); const n = log.length; if (n > 2) log.length = start; return n; }
export function popped(all: string[]): string[] { const base = all.length - 2; if (base >= 0) all.length = base; return all; }
export function sum(all: string[]): number { let n = 0; for (const t of all) n += t.length; return n; }
tried(["a"]); tried(["b", "c"]); sum(log); sum(popped(["a", "b", "c"])); sum(popped(["a"]));
