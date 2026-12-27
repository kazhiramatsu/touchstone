// open: 9:40
// A tag is called like any function, and what it does to an array ends what a test of the length has said.
// (`xs` never leaves this block, so `keeps` cannot touch it; `ys` is closed over by `empties`, so the second stays open.)
class A { a = 1; }
const seen: unknown[] = [], xs: A[] = [new A(), new A()], ys: A[] = [new A(), new A()];
const keeps = (q: TemplateStringsArray, ...r: number[]): void => { seen.push(q.length, r.length); };
const empties = (q: TemplateStringsArray, ...r: number[]): void => { ys.length = 0; seen.push(q.length, r.length); };
for (let i = 0; i < xs.length; i++) { keeps`a${i}b`; const x: A = xs[i]!; seen.push(x); }
if (ys.length > 0) { empties`a`; const y: A = ys[0]!; seen.push(y); }
console.log(seen.length);
export {};
