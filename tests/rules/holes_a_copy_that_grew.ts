// open: 4:63, 4:78
class T { constructor(readonly id: number) {} }
export function put(all: T[], t: T): T[] { const out = all.slice(); all.push(t); all.push(t); for (let i = all.length - 1; i > 1; i--) out[i] = t; return out; }
export function sum(all: T[]): number { let n = 0; for (const t of all) n += t.id; return n; }
const t = new T(1); try { sum(put([t], t)); } catch { /* */ }
