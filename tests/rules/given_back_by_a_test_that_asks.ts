// open: 8:14, 9:14, 10:13, 11:13, 12:13
// `instanceof` asks a class that has an answer of its own, and that may change what the test is given, or the variable.
class A { next = 1; static [Symbol.hasInstance](_x: unknown): boolean { o.k = undefined; o.xs = []; ys = []; i = 5; return true; } }
class V { v = 1; }
const o: { k: A | undefined; xs: V[] } = { k: undefined, xs: [] };
let ys: V[] = [], i = 0;
function isA(x: any): any { if (x instanceof A) return x; throw new TypeError("no A"); }
function use(_x: A): void { }
function too(_x: A): void { }
function v1(_x: V): void { }
function v2(_x: V): void { }
function v3(_x: V): void { }
o.k = new A(); isA(o.k).next; use(o.k!);
o.k = new A(); if (isA(o.k)) too(o.k!);
o.xs = [new V()]; if (0 < isA(o.xs).length) v1(o.xs[0]!);
ys = [new V()]; if (0 < isA(ys).length) v2(ys[0]!);
const zs = [new V()]; i = 0; if (isA(i) < zs.length) v3(zs[i]!);
