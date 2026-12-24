// open: 19:31, 19:93, 19:95
// A property is read again after its test in places whose order of running is not that of the text. (What stands at each `see` is
// held to Node; no place is typed with a class.)
class A { a = "a"; }
class B { b = "b"; }
const out: unknown[] = [];
function see(x: unknown): number { out.push(x instanceof A); return 1; }
const s: { e: A | B; f?: unknown } = { e: new A() };
function bad(): number { s.e = new B(); return 1; }
function reset(): void { s.e = new A(); }
// default values of parameters, fields, static blocks, catch, labels
function f1(x = s.e instanceof A ? (bad(), see(s.e)) : 0, y = see(s.e)): number { return x + y; }
f1(); reset();
class C1 { x = s.e instanceof A ? (see(s.e), bad(), see(s.e)) : 0; y = see(s.e); static { if (s.e instanceof A) { bad(); see(s.e); } } }
reset(); new C1(); reset();
if (s.e instanceof A) { try { bad(); throw 1; } catch { see(s.e); } finally { see(s.e); } see(s.e); } reset();
if (s.e instanceof A) { l: { if (out.length > 0) break l; bad(); } see(s.e); } reset();
if (s.e instanceof A) { l: { bad(); break l; } see(s.e); } reset();
if (s.e instanceof A) { const o = { get k(): number { bad(); return 1; } }; see(s.e); const { k } = o; see(s.e); reset(); } 
if (s.e instanceof A) { for (let i = 0, j = (bad(), 0); i < 1; i++, j = see(s.e)) see(s.e); } reset();
if (s.e instanceof A) { let i = 0; do { see(s.e); } while (i++ < 1 && bad()); see(s.e); } reset();
if (s.e instanceof A) { switch (out.length > 0) { default: see(s.e); break; case bad() > 5: see(s.e); } } reset();
if (s.e instanceof A && [1].some(() => bad() > 0)) see(s.e); reset();
if (s.e instanceof A) { const g = function* (): Generator<number> { yield bad(); }; void g; see(s.e); }
console.log(out.join());
