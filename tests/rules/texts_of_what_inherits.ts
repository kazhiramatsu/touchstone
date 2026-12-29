// open: 7:42, 8:46
// What an object finds in its prototype is asked for as what it has itself.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, t = (): any => { h.p = undefined; return "a"; };
const o: any = Object.create({ toJSON: t }), s: any = Object.create({ toString: t });
if (h.p) { log(JSON.stringify(o)); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { log(`${s}`); const x: A = h.p; log(x); }
export {};
