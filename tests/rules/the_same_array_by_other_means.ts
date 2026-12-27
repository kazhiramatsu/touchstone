// open: 5:17, 5:64, 5:79, 5:90, 5:97, 6:166, 6:175, 6:175, 7:105, 11:75, 14:14, 14:39, 14:69, 14:76, 17:114, 20:131
// An array that has been asked is cut where a function is handed over, by a key, by `defineProperty`, by `assign` and in a getter.
class A { t = "a"; }
const out: any[] = [];
function byCode(xs: A[], f: (ys: A[]) => void): void { if (0 < xs.length) { f(xs); const q: A = xs[0]!; out.push(q); } }
byCode([new A(), new A(), new A()], (ys) => { ys.splice(0); }); byCode([new A(), new A(), new A()], (ys) => { delete ys[0]; }); byCode([new A(), new A(), new A()], (ys) => { Array.prototype.splice.call(ys, 0); });
function byAKey(xs: A[], k: string): void { const o: any = xs; if (0 < xs.length) { put(o, k, 0); const q: A = xs[0]!; out.push(q); } }
function put(o: any, k: string, v: any): void { o[k] = v; }
byAKey([new A(), new A(), new A()], "length");
function defines(o: any): void { Object.defineProperty(o, "length", { value: 0 }); }
function defined(xs: A[]): void { if (0 < xs.length) { defines(xs); const q: A = xs[0]!; out.push(q); } }
defined([new A(), new A(), new A()]);
function setBy(o: any): void { Object.assign(o, { length: 0 }); }
function set(xs: A[]): void { if (0 < xs.length) { setBy(xs); const q: A = xs[0]!; out.push(q); } }
set([new A(), new A(), new A()]);
const all = [new A(), new A(), new A()]; class Cuts { get k(): A { all.length = 0; return new A(); } }
function asks(xs: A[], o: any): void { for (let i = 0; i < xs.length; i++) { const z = o.k; xs[i + 0] = z; const q: A = xs[0]!; out.push(q); } }
asks(all, new Cuts());
function defineAt(x: any): void { Object.defineProperty(x, "9", { value: new A(), writable: true, enumerable: true, configurable: true }); }
function byDefinition(a: A[], b: A[]): void { if (b.length >= a.length) { defineAt(a); for (let i = 0; i < a.length; i++) { const q: A = b[i]!; out.push(q); } } }
byDefinition([new A()], [new A()]);
