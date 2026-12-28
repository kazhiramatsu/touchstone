// open: 4:1, 6:1, 8:1, 10:1, 12:1, 14:1, 14:120, 16:1, 18:1, 20:1, 20:197, 22:38, 23:1, 24:1, 24:180, 26:1, 26:213, 28:1, 28:201, 30:1, 32:1, 34:1, 36:1, 38:83, 39:1
// What a decorator does, or what it puts there, is done where the class is made, or an instance, or where that is asked: what was tested before holds no more.
const lost = (...xs: any[]): any => xs[0];
function f1(): number { let x: number | string = 1; class A { @((_v: any, _c: any) => { x = "s"; }) m() { } } return x; }
f1();
function f2(o: { k: number | string }): number { if (typeof o.k !== "number") return 0; const set = (_v: any, _c: any): void => { o.k = "s"; }; class A { @set m() { } } return o.k; }
f2({ k: 1 });
function f3(o: { k: number | string }): number { if (typeof o.k !== "number") return 0; const set = (_v: any, _c: any): void => { o.k = "s"; }; @set class A { } return o.k; }
f3({ k: 1 });
function f4(o: { k: number | string }): number { if (typeof o.k !== "number") return 0; const set = (_v: any, c: any): void => { c.addInitializer(() => { o.k = "s"; }); }; class A { @set static f = 1; } return o.k; }
f4({ k: 1 });
function f5(o: { k: number | string }): number { const set = (_v: any, c: any): void => { c.addInitializer(() => { o.k = "s"; }); }; class A { @set f = 1; } if (typeof o.k !== "number") return 0; new A(); return o.k; }
f5({ k: 1 });
function f6(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set f = 1; } if (typeof o.k !== "number") return 0; new A(); return o.k; }
f6({ k: 1 });
function f7(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set m() { } } const a = new A(); if (typeof o.k !== "number") return 0; a.m(); return o.k; }
f7({ k: 1 });
function f8(o: { k: number | string }): number { const set = (_v: any, c: any): any => ({ get() { o.k = "s"; return 1; } }); class A { @set accessor m = 1; } const a = new A(); if (typeof o.k !== "number") return 0; const v = a.m; return o.k; }
f8({ k: 1 });
function f9(o: { k: number | string }): number { const set = (_v: any, c: any): any => { o.k = "s"; return () => { }; }; if (typeof o.k !== "number") return 0; const A = class { @(set) m() { } }, w: number = o.k; return w; }
f9({ k: 1 });
class This { k: number | string = 1; f(): number { const set = (_v: any, c: any): void => { this.k = "s"; }; if (typeof this.k !== "number") return 0; class A { @set m() { } } return this.k; } }
new This().f();
function f10(): number { const xs: (number | string)[] = [1]; const set = (_v: any, c: any): void => { xs.pop(); }; if (xs.length !== 1) return 0; class A { @set m() { } } return xs[0] as number; }
f10();
function g1(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set get m() { return 1; } } const a = new A(); if (typeof o.k !== "number") return 0; const v = a.m; return o.k; }
g1({ k: 1 });
function g2(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set static get m() { return 1; } } if (typeof o.k !== "number") return 0; const v = A.m; return o.k; }
g2({ k: 1 });
function g3(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set set m(x: any) { } } const a = new A(); if (typeof o.k !== "number") return 0; a.m = 1; return o.k; }
g3({ k: 1 });
function g4(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { m() { } @set n() { } t() { this.n(); } } const a = new A(); if (typeof o.k !== "number") return 0; a.t(); return o.k; }
g4({ k: 1 });
function g5(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set static n() { } static t() { this.n(); } } if (typeof o.k !== "number") return 0; A.t(); return o.k; }
g5({ k: 1 });
function g6(o: { k: number | string }): number { const set = (_v: any, c: any): any => () => { o.k = "s"; }; class A { @set n() { } } class B extends A { override n() { super.n(); } } const b = new B(); if (typeof o.k !== "number") return 0; b.n(); return o.k; }
g6({ k: 1 });
class Own { k: any = 1; @((_v: any, c: any): any => (x: any) => x) n: number = 1; f(): number { if (typeof this.k !== "number") return 0; this.g(); return this.k; } @((_v: any, c: any): any => function (this: any) { this.k = "s"; }) g() { } }
new Own().f();
export {};
// Node's own translation does otherwise: it does not know decorators.
