class T { constructor(readonly id: number) {} }
const missing = new T(0), other = new T(1);
function swapped(all: T[]): T[] { const ts = all.slice(); if (ts.includes(other)) ts[ts.indexOf(other)] = missing; return ts; }
export function last(all: T[]): T[] { const ts = all.slice(); if (ts.length > 0) ts[ts.length - 1] = missing; return ts; }
export function sum(all: T[]): number { let n = 0; for (const t of all) n += t.id; return n; }
sum(swapped([other, missing])); sum(swapped([missing])); sum(last([other, other])); sum(last([]));
