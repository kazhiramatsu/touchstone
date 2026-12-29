// open: 6:111, 7:135, 8:133
// An accessor that is asked how an object becomes a text has run, though it gives nothing. So has one that gives a method.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); };
if (h.p) { try { log(`${{ get toString(): any { h.p = undefined; throw 1; } }}`); } catch { log("a"); } const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { try { log(JSON.stringify({ get toJSON(): any { h.p = undefined; throw 1; } })); } catch { log("a"); } const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { const o = { get f(): () => void { h.p = undefined; throw 1; } }; try { o.f(); } catch { log("a"); } const x: A = h.p; log(x); }
export {};
