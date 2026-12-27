// open: 4:63, 4:78
class T { constructor(readonly id: number) {} }
export function put(all: T[], out: T[], t: T): T[] { for (let i = 0; i < all.length; i++) out[i + 1] = t; return out; }
export function sum(all: T[]): number { let n = 0; for (const t of all) n += t.id; return n; }
const t = new T(1); try { sum(put([t], [], t)); } catch { /* */ }
