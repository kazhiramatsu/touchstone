// open: 4:63, 4:78
class T { constructor(readonly id: number) {} }
export function put(all: T[], names: string[], name: string, t: T): T[] { const out = all.slice(); out[names.indexOf(name)] = t; return out; }
export function sum(all: T[]): number { let n = 0; for (const t of all) n += t.id; return n; }
const t = new T(1); try { sum(put([t], ["a", "b", "c"], "c", t)); } catch { /* */ }
