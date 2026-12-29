// An object or an array that the program writes out becomes a text, or JSON, without that anything of the program's runs: what has been found out
// before stays so.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, o = { a: 1, b: [1, { c: 2 }] };
if (h.p) { log(`${{ a: 1 }}`); const x: A = h.p; log(x); }
if (h.p) { log("" + [{ a: 1 }, [2, { b: 1 }]]); const x: A = h.p; log(x); }
if (h.p) { log(JSON.stringify(o)); const x: A = h.p; log(x); }
if (h.p) { log(JSON.stringify([o, [1]], null, 2)); const x: A = h.p; log(x); }
h.p = undefined; log(h.p);
export {};
