// open: 4:120, 5:124
// The length that a test has asked is that of an array which a function may have put another in the place of in between.
class A { a = 1; }
function first(xs: A[]): string { let ys = xs; const cut = (): void => { ys = []; }; if (ys.length > 0) { cut(); const a: A = ys[0]!; return String(a); } return ""; }
function at(xs: A[]): string { let ys = xs, i = 0; const cut = (): void => { ys = []; }; if (i < ys.length) { cut(); const a: A = ys[i]!; return String(a); } i++; return ""; }
function kept(xs: A[]): string { let ys = xs; const cut = (): void => { ys = []; }; if (ys.length > 0) { const a: A = ys[0]!; cut(); return String(a); } return ""; }
console.log(first([new A()]), at([new A()]), kept([new A()]));
