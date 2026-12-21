// open: 7:71, 8:1
// Classes that are never made, and so have no instance: a test that something is no instance of one lets nothing through
// there, so it must not be what keeps a call that changes something, or a store of `x.k |= y`, from being seen.
function never(): void { class C0 { } class C1 { get k(): number { return 0; } set k(_v: number) { } } new C0(); new C1(); }
class A { e: any = "a"; next(): number { this.e = "b"; return 1; } }
class B { b = "b"; } class K { k = 1; }
{ const s = new A(); s.e = s; if (s.e instanceof A) { s.next(); const x: A = s.e; console.log(x); } }
function pick(s: K): A { const k = s.k; if ((k & 2) !== 0) return new B() as any; return new A(); }
{ const s = new K(); s.k |= 2; console.log(pick(s)); }
