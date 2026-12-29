// What `console.log` is given first and is no text says nothing of how the rest is shown. After a text that nobody knows here it may be a `%o`: then
// what stands on the prototypes of an object is shown too, but of a number, a text or a truth value no more than what it is.
class A { a = 1; }
class H { p: A | undefined = new A(); size: number = Number("1"); }
class C { c = 1; }
const h = new H(), n: any = 1, t = String("a"), m = new Map([["a", 1]]), log = (x: unknown): void => { process.stdout.write(typeof x); };
if (h.p) { console.log(n, 1); const x: A = h.p; log(x); }
if (h.p) { console.log(true, new C()); const x: A = h.p; log(x); }
if (h.p) { console.log(t, 1, "a", null, undefined, 1n); const x: A = h.p; log(x); }
if (h.p) { console.log(t, { a: 1 }, [1, "a"]); const x: A = h.p; log(x); }
if (m.size === 1) { console.log(m.get("a"), m.has("a"), h.size); const x: 1 = m.size; log(x); }
h.p = undefined; log(h.p);
export {};
