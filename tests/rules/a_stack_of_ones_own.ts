// open: 6:108
// An object may say itself what is under `stack`, and that does what it does.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H();
const s = { get stack(): string { h.p = undefined; return "s"; } }; if (h.p) { console.log(s.stack); const x: A = h.p; console.log(x); }
export {};
