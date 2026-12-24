// open: 9:65, 11:50
// A listener that nobody but the library has got runs where the event comes about, and that may be where the program asks the
// library for something else: `console.log` puts a listener of its own on the stream, and takes it away again.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const t = new EventTarget(), h0 = new H(); t.addEventListener("x", () => { h0.p = new B(); });
if (h0.p === undefined) { t.dispatchEvent(new Event("x")); used(h0.p); }
const h1 = new H(); process.stdout.on("newListener", () => { h1.p = new B(); });
if (h1.p === undefined) { console.log("x"); used(h1.p); }
// nothing comes about where nothing is asked of either
const h2 = new H(); t.addEventListener("y", () => { h2.p = new B(); }); if (h2.p === undefined) { typeof t; Math.max(1, 2); used(h2.p); }
// in part: 8:7, 8:44, 9:27, 13:21
