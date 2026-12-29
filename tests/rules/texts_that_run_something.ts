// open: 7:45, 8:46, 9:55, 10:69
// But one that has something under one of the names that are asked for then runs that.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, t = (): any => { h.p = undefined; return "a"; };
const b: any = {}; b.toString = t;
if (h.p) { log(`${{ toString: t }}`); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(`${b}`); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(+{ valueOf: t }); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(JSON.stringify({ toJSON: t })); const x: A = h.p; log(x); }
export {};
