// open: 12:41, 13:41, 14:41, 15:41, 16:41, 17:42, 18:42, 19:74, 25:68, 27:70, 31:86, 32:82, 36:119, 40:60, 41:62, 45:7, 45:13, 48:99, 48:99, 48:118, 48:118
// What an `if` or a declaration says of a length, with another operator in the same place, says something else or nothing.
class A { n = 1; }
const make = (k: number): A[] => { const all: A[] = []; for (let i = 0; i < k; i++) all.push(new A()); return all; };
const no = (f: () => unknown): unknown => { try { return f(); } catch { return "-"; } };

// (a difference or a product is not a sum)
const ways = (xs: A[]): string => {
  let out = "";
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    if (i + j < xs.length) out += xs[i + j].n;
    if (i - j < xs.length) try { out += xs[i - j].n; } catch { out += "-"; }
    if (i - j < xs.length) try { out += xs[i + j].n; } catch { out += "-"; }
    if (i * j < xs.length) try { out += xs[i * j].n; } catch { out += "-"; }
    if (i + j < xs.length) try { out += xs[i - j].n; } catch { out += "-"; }
    if (i + 1 < xs.length) try { out += xs[i - 1].n + xs[i + 1].n; } catch { out += "-"; }
    if (i <= xs.length + 1) try { out += xs[i].n; } catch { out += "-"; }
    if (i <= xs.length - 0) try { out += xs[i].n; } catch { out += "-"; }
    if (i <= xs.length - 2) { out += xs[i].n + xs[i + 1].n; try { out += xs[i + 2].n; } catch { out += "-"; } }
    if (i + 1 <= xs.length - 1) out += xs[i + 1].n;
  }
  return out;
};
// (what a minus or a remainder says is not what a `!` or an `===` says)
function minus(xs: A[]): number { if (-xs.length) return 0; return xs[0].n; }
function not(xs: A[]): number { if (!xs.length) return 0; return xs[0].n; }
function rest(xs: A[]): number { if (xs.length % 2) return 0; return xs[1].n; }
function none(xs: A[]): number { if (xs.length === 2) return xs[1].n; return 0; }
function some(xs: A[]): number { if (xs.length !== 0) return xs[0].n; return 0; }
// (where one of two is not so, neither is)
function neither(xs: A[], c: boolean): number { if (xs.length || c) return 0; return xs[0].n; }
function nor(xs: A[], c: boolean): number { if (c || xs.length) return 0; return xs[0].n; }
function both(xs: A[], c: boolean): number { let all = 0; for (let i = 0; i < 3; i++) { if (i >= xs.length || c) continue; all += xs[i].n; } return all; }
function also(xs: A[], c: boolean): number { let all = 0; for (let i = 0; i < 3; i++) { if (c || i >= xs.length) continue; all += xs[i].n; } return all; }
// (the greater of two is no bound, and the smaller one is)
function greater(xs: A[]): number { const m = Math.max(xs.length, 2); let all = 0; for (let i = 0; i < m; i++) all += xs[i].n; return all; }
function smaller(xs: A[]): number { const m = Math.min(xs.length, 2); let all = 0; for (let i = 0; i < m; i++) all += xs[i].n; return all; }
function fewer(xs: A[], ys: A[]): number { const m = ys.length; let all = 0; if (m <= xs.length) for (let i = 0; i < m; i++) all += xs[i].n; return all; }
// (half of a length need not be whole, and one more than it is behind the end)
function half(xs: A[]): number { if (xs.length > 1) return xs[xs.length / 2].n; return 0; }
function behind(xs: A[]): number { if (xs.length > 1) return xs[xs.length + 1].n; return 0; }
function last(xs: A[]): number { if (xs.length > 1) return xs[xs.length - 1].n; return 0; }
// (a store that is below what the length was leaves no hole)
function store(xs: A[], q: number): number { const m = xs.length; if (q < m) xs[q] = new A(); let all = 0; for (let i = 0; i < xs.length; i++) all += xs[i].n; return all; }
const gap = [new A(), , new A()] as A[];
console.log(ways(make(0)), ways(make(3)), no(() => minus(make(0))), not(make(1)), no(() => rest(make(0))), none(make(2)), some(make(1)));
console.log(no(() => neither([], false)), no(() => nor([], false)), both(make(2), false), also(make(2), false), no(() => greater(make(1))), smaller(make(3)), fewer(make(3), make(2)));
console.log(no(() => half(make(3))), no(() => behind(make(3))), last(make(3)), store(make(2), 1), gap[0].n, no(() => gap[1].n));
