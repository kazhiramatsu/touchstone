// open: 8:59, 9:46, 10:59
// However it has come there.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, t = (): any => { h.p = undefined; return "a"; };
const k = String("toString") as string, j = String("toJSON") as string, a: any = [1], b: any = {};
a[j] = t; b[k] = t;
if (h.p) { log("" + [{ [Symbol.toPrimitive]: t }]); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(`${b}`); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(JSON.stringify([a])); const x: A = h.p; log(x); }
export {};
