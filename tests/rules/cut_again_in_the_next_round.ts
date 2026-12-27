// open: 5:31, 7:107, 8:104, 8:121, 9:128, 9:145, 10:150, 10:167, 11:167, 11:184, 12:139, 12:156, 14:89, 14:106, 15:155, 15:177
// A length that is stored is no hole where it is no more than the array has. In the round before it may have been a smaller one: what the
// array is then made longer by is not there.
class A { t = "a"; }
const out: any[] = [], see = (q: A): void => { out.push(q); };
const some = (n = 3): A[] => Array.from({ length: n }, () => new A());
function up(xs: A[]): void { const m = xs.length; for (let i = 0; i < m; i++) { xs.length = i; for (const q of xs) see(q); } }
function begun(xs: A[]): void { for (let i = 0, m = xs.length; i < m; i++) { xs.length = i; for (const q of xs) { const z: A = q; out.push(z); } } }
function given(xs: A[], by: number[]): void { const m = xs.length; for (const k of by) if (k <= m) { xs.length = k; for (const q of xs) { const z: A = q; out.push(z); } } }
function fresh(by: number[]): void { const xs = [new A(), new A(), new A()], m = xs.length; for (const k of by) if (k < m) xs.length = k; for (const q of xs) { const z: A = q; out.push(z); } }
function whiles(xs: A[], a: number, b: number): void { if (a > xs.length || b > xs.length) return; let k = 0; while (k++ < 2) xs.length = k === 1 ? a : b; for (const q of xs) { const z: A = q; out.push(z); } }
function both(xs: A[], a: number, b: number): void { if (a > xs.length || b > xs.length) return; xs.length = a; xs.length = b; for (const q of xs) { const z: A = q; out.push(z); } }
function again(xs: A[], k: number, n: number): void { if (k > xs.length) return; if (n) xs.length = 0; if (n < 2) again2(xs, k, n); }
function again2(xs: A[], k: number, n: number): void { if (n) xs.length = k; for (const q of xs) { const z: A = q; out.push(z); } }
class S { xs: A[] = some(); cut(m: number, by: number[]): void { if (m > this.xs.length) return; for (const k of by) { this.xs.length = m - k; for (const q of this.xs) { const z: A = q; out.push(z); } } } }
up(some()); begun(some()); given(some(), [0, 2]); fresh([0, 2]); whiles(some(), 0, 2); both(some(), 0, 2); again(some(), 2, 1); new S().cut(3, [3, 1]);
// (asked in each round, or left behind it)
function asked(xs: A[], by: number[]): void { for (const k of by) { if (k > xs.length) return; xs.length = k; } for (const q of xs) { const z: A = q; out.push(z); } }
function left(xs: A[], by: number[]): void { const m = xs.length; for (const k of by) if (k < m) { xs.length = k; break; } for (const q of xs) { const z: A = q; out.push(z); } }
function down(xs: A[]): void { while (xs.length > 1) xs.length--; for (const q of xs) { const z: A = q; out.push(z); } }
function begins(xs: A[], k: number): void { let n = 0; if (k > xs.length) return; for (xs.length = k; n < 0;) n++; for (const q of xs) { const z: A = q; out.push(z); } }
asked(some(), [2, 1]); begins(some(), 2); left(some(), [2, 1]); down(some());
