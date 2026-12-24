// open: 8:156, 9:139, 10:190, 11:131, 13:172, 13:246
// A listener runs where something is asked of what it listens to, and may store something in a property of which a test has said
// something. Not all that is asked says so: `console.log` listens to its stream for a moment, and that is an event, too.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A): void } = (v: any): void => { };
const h0 = new H(), c0 = new AbortController(); c0.signal.addEventListener("abort", () => { h0.p = new B(); }); if (h0.p === undefined) { c0.abort(); used(h0.p); }
const h1 = new H(), c1 = new AbortController(); c1.signal.onabort = () => { h1.p = new B(); }; if (h1.p === undefined) { c1.abort(); used(h1.p); }
const h2 = new H(), abort = (): void => { c2.abort(); }, c2 = new AbortController(); c2.signal.addEventListener("abort", () => { h2.p = new B(); }); if (h2.p === undefined) { abort(); used(h2.p); }
const h3 = new H(); process.stdout.on("newListener", () => { h3.p = new B(); }); if (h3.p === undefined) { console.log("x"); used(h3.p); }
// what is of the language calls nobody, nor does a thing that the program has made
const h4 = new H(), xs = [1], m = new Map([[1, 2]]); process.stdout.on("newListener", () => { h4.p = new B(); }); if (h4.p === undefined) { Math.max(1, 2); isNaN(3); used(h4.p); } if (h4.p === undefined) { m.get(1); xs[0]; Object.keys(xs); used(h4.p); }
// in part: 8:21, 8:49, 8:139, 9:21, 9:49, 9:122, 10:43, 10:58, 10:86
