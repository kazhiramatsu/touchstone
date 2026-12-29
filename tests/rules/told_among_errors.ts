// open: 13:43, 14:35, 15:79, 16:83, 17:76
// The `stack` of an error is made when somebody asks for it, and nobody knows what runs then. What is shown and is no error has none, though the
// program has classes of errors.
class Wrong extends Error { constructor(readonly code: number) { super(`code ${code}`); } }
class A { a = 1; }
class H { p: A | undefined = new A(); size: number = Number("1"); }
const h = new H(), log = (x: string | number): void => { console.log(x); }, any = (x: unknown): void => { console.log(typeof x); }, from: any = JSON.parse("{}");
try { if (h.size > 2) throw new Wrong(1); } catch (e) { if (e instanceof Wrong) log(e.code); }
if (h.size === 1) { log("one"); console.log(`n`, 1, true); const x: 1 = h.size; log(x); }
if (h.p) { log("there"); const x: A = h.p; log(x.a); }
if (h.p) { console.log({ a: 1 }, [1, "a"]); const x: A = h.p; log(x.a); }
// (what has been kept of an error, or comes from outside)
if (h.p) { any(new Wrong(2).stack); const x: A = h.p; any(x); }
if (h.p) { any(from.stack); const x: A = h.p; any(x); }
if (h.p) { const o: any = {}; Error.captureStackTrace(o); any(o.stack); const x: A = h.p; any(x); }
if (h.p) { const o: any = Object.assign([1], { stack: "a" }); any(o.stack); const x: A = h.p; any(x); }
if (h.p) { const o: any = Object.create(new Wrong(3)); any(o.stack); const x: A = h.p; any(x); }
h.p = undefined; log(typeof h.p);
export {};
