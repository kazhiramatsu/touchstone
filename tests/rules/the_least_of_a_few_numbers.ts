// open: 6:101, 8:118, 10:108, 12:135
// What `Math.min` gives is one of its arguments, and a whole number only if each is: as an index it need not be one of the array's.
class A { t = "a"; }
const out: any[] = [];
const mk = (): A[] => [new A(), new A(), new A()];
function last(xs: A[], x: number): void { const n = Math.min(xs.length - 1, x); if (n >= 0) { const q: A = xs[n]!; out.push(q); } }
last(mk(), 0.5);
function down(xs: A[], x: number): void { const n = Math.min(xs.length, x); for (let i = n - 1; i >= 0; i--) { const q: A = xs[i]!; out.push(q); } }
down(mk(), 2.5);
function named(xs: A[], x: number): void { const n = Math.min(xs.length - 1, x), m = n; if (m > 0) { const q: A = xs[m - 1]!; out.push(q); } }
named(mk(), 1.5);
function either(xs: A[], x: number, c: boolean): void { const n = Math.min(c ? xs.length - 1 : xs.length - 2, x); if (n > -1) { const q: A = xs[n]!; out.push(q); } }
either(mk(), 0.5, true);
// (one that stays below it is no more than the length all the same)
function up(xs: A[], x: number): void { const n = Math.min(xs.length, x); for (let i = 0; i < n; i++) { const q: A = xs[i]!; out.push(q); } }
up(mk(), 2.5);
function first(xs: A[], x: number): void { const n = Math.min(xs.length - 1, x); for (let i = 0; i < n; i++) { const q: A = xs[i]!; out.push(q); } }
first(mk(), 1.5);
// (and these are whole)
function follows(xs: A[]): void { let end = xs.length; for (let i = xs.length - 1; i >= 0; i--) if (i === 1) end = i; for (let i = end - 1; i >= 0; i--) { const q: A = xs[i]!; out.push(q); } }
follows(mk());
function filled(n: number): void { let m = 0; while (m < n) m++; const ys: A[] = []; for (let i = 0; i < m; i++) ys.push(new A()); for (let i = m - 1; i >= 0; i--) { const q: A = ys[i]!; out.push(q); } }
filled(3);
