// open: 6:89
// What an object says of its kind may be an accessor's.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, t = (): any => { h.p = undefined; return "a"; };
if (h.p) { const s = `${{ get [Symbol.toStringTag](): string { return t(); } }}`; const x: A = h.p; log(x); log(s); }
export {};
