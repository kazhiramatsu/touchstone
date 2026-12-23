// open: 9:46, 10:48, 11:53, 12:44, 16:50, 17:44, 21:33
// What has been tested may be another after whatever goes through an array of which an element has a getter or a setter.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B();
const p: any = { a: new A(), b: new A(), c: new A(), d: new A() }, runs: any = [];
Object.defineProperty(runs, 0, { get() { p.a = p.b = p.c = p.d = there; return 1; }, set() { p.d = there; } });
if (p.a instanceof A) { void [...runs]; used(p.a); }
if (p.b instanceof A) { const [x] = runs; used(p.b); }
if (p.c instanceof A) { const x = { ...runs }; used(p.c); }
if (p.d instanceof A) { runs.push(1); used(p.d); }
const q: any = { a: new A(), b: new A() }, looked: any = [];
Object.defineProperty(looked, 0, { get() { q.a = q.b = there; return 1; } });
const steps: any = looked.values();
if (q.a instanceof A) { looked.includes(1); used(q.a); }
if (q.b instanceof A) { steps.next(); used(q.b); }
let n = 0;
const turns: any = [];
Object.defineProperty(turns, 0, { get() { return n++ ? there : new A(); } });
if (turns[0] instanceof A) used(turns[0]);
