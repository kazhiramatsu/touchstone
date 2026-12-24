// open: 7:11, 7:37, 9:99, 11:107, 15:13, 15:39, 15:63, 15:92, 17:204, 18:198, 20:282, 20:361, 22:168, 24:150, 25:146, 26:170, 27:200, 30:268, 38:1, 38:43, 38:110, 38:149, 39:13, 39:30, 39:47
// What a property was when it was tested it is until something is stored there: under its name, at an index, by a function that is
// called. (No object here has a getter or a setter but the classes that are about them: one anywhere is one that may be meant.)
class A { a: string = "a"; }
class B { b: string = "b"; }
class S { e: any = new A(); }
class K { kind: number; constructor(kind: number) { this.kind = kind; } }
class One { kind: number = 1; }
const said = (x: any): string => (x instanceof A ? "A" : x instanceof B ? "B" : String(x)), one = (n: any): One | undefined => (n.kind === 1 ? n : undefined);
// an element makes an array longer, also by its name; two arrays may be over one buffer
{ const xs: any = []; let k = new K(0); if (xs.length === 0) { xs["0"] = 5; k = new K(xs.length); } const x: One | undefined = one(k); console.log(x === (k as any)); }
{ const xs: any = [1]; let k = new K(0); if (xs[0] === 2 || xs[0] === 1) { xs[0] = xs[0] === 1 ? 3 : 1; k = new K(xs[0]); } console.log(k.kind); }
// the variable that a getter gives is no property, and gives another each time
{ class N { e: any; constructor(e: any) { this.e = e; } } const first = new N(new A()), second = new N(new B()); let last = second; class T { get turn(): N { last = last === first ? second : first; return last; } }
  const f = (t: T): A | undefined => (t.turn.e instanceof A ? t.turn.e : undefined); const x: A | undefined = f(new T()); console.log(said(x)); }
// what a getter or a setter calls stores as well
{ const s = new S(), other = new B(), store = (): number => { s.e = other; return 1; }; class Q { get calls(): number { return store(); } } const q = new Q(); if (s.e instanceof A) { void q.calls; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), other = new B(), store = (): void => { s.e = other; }; class Q { set stores(x: number) { if (x > 0) store(); } } const q = new Q(); if (s.e instanceof A) { q.stores = 1; const x: A = s.e; console.log(said(x)); } }
// of whichever class the getter is
{ const s = new S(), other = new B(), hold: any = { f(): void { } }; class P1 { get zip(): number { hold.f(); return 1; } } class P2 { get zip(): number { hold.f(); s.e = other; return 1; } } const p1: any = new P1(), p2: any = new P2(); if (s.e instanceof A) { void p1.zip; const x: A = s.e; console.log(said(x)); } if (s.e instanceof A) { void p2.zip; const x: A = s.e; console.log(said(x)); } }
// under whatever name
{ const s = new S(), other = new B(); class Q { get "\ud800"(): number { s.e = other; return 1; } } const q = new Q(); if (s.e instanceof A) { void q["\ud800"]; const x: A = s.e; console.log(said(x)); } }
// what stands behind it in the text runs before it: what is taken apart, and what every case of a `switch` asks for
{ const s = new S(), other = new B(), store = (): any => { s.e = other; return []; }; let y: any; if (s.e instanceof A) { [y = s.e] = store(); const x: A = y; console.log(said(x)); } }
{ const s = new S(), other = new B(), store = (): any => { s.e = other; return {}; }; if (s.e instanceof A) { const { y = s.e } = store(); const x: A = y; console.log(said(x)); } }
{ const s = new S(), other = new B(), store = (): any => { s.e = other; return undefined; }; if (s.e instanceof A) { const { y: [z = s.e] = [store()] }: any = {}; const x: A = z; console.log(said(x)); } }
{ const s = new S(), other = new B(), store = (): number => { s.e = other; return 1; }; if (s.e instanceof A) { let y: any; switch (2) { default: y = s.e; break; case store(): y = undefined; } const x: A = y; console.log(said(x)); } }
// what a loop goes through is worked out once, before any round of it
{ const s = new S(), other = new B(), store = (): void => { s.e = other; }, one2 = (x: A): A[] => [x], rounds = (x: A): number => (x instanceof A ? 2 : 0); if (s.e instanceof A) for (const x of one2(s.e)) { store(); console.log(said(x)); } s.e = new A(); if (s.e instanceof A) for (let i = rounds(s.e); i > 0; i--) store(); }
{ const s = new S(), other = new B(), it: any = { [Symbol.iterator](): any { let i = 0; return { next(): any { s.e = other; return { done: i++ > 0, value: 1 }; } }; } }, list = (_x: A): Iterable<number> => it; if (s.e instanceof A) for (const _ of list(s.e)) { const x: A = s.e; console.log(said(x)); } }
// another name, another function's, and what is only read leave it as it is
{ const s: any = new S(), count = { n: 0 }, note = (): number => { count.n = count.n + 1; return count.n; }, tell = (o: { n: number }): boolean => (o.n & 1) === 0; class Q { n: number = 1; get quiet(): number { return this.n; } } const q = new Q();
  if (s.e instanceof A) { note(); if (tell(count)) s.other = note(); q.n = q.quiet + 1; const x: A = s.e; console.log(said(x), count.n, s.other); } }
// what is put together with `|=` is stored as well
class Marks { marks: number = 0; }
{ const m = new Marks(), n = new Marks(), both = (x: Marks): void => { if (x.marks === 0) { x.marks |= 2; console.log(x.marks); x.marks &= ~2; console.log(x.marks); m.marks ^= 1; console.log(x.marks); } }; both(m); both(n); }
// (a function that is made behind a test of a number is another function's code, and may run when that is something else)
function later(kind: number): A[] { const made: A[] = []; const make = (): void => { if (kind !== 1) return; made.push(new A()); }; if (kind === 2) made.push(...[1].map(() => new A())); make(); kind = 1; make(); return made; }
console.log(later(1).length, later(2).length, later(3).length);
// in part: 30:178, 30:249
