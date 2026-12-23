// open: 10:6, 11:29, 12:29, 13:6, 14:28, 15:6, 18:60, 18:115, 22:54, 27:6, 31:6, 36:46, 37:48, 38:53, 39:44, 43:50, 44:44, 48:33
// What an array's getter gives stands there for whoever goes through the array, and its setter is called with what is stored there.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B();

const gives: any = [new A()];
Object.defineProperty(gives, 0, { get() { return there; }, enumerable: true, configurable: true });
used(gives[0]);
for (const x of gives) used(x);
const [first] = gives; used(first);
used({ ...gives }[0]);
gives.map((x: any) => used(x));
used(Object.getOwnPropertyDescriptor(gives, 0)!.get!());

const asks: any = [];
Object.defineProperty(asks, "own", { get(this: any) { used(this.held); return 1; }, set(this: any, v: any) { used(v); } });
asks.held = there; asks.own = there; void asks.own;

const takes: any = [new A()];
Object.defineProperty(takes, 0, { set(v: any) { used(v); } });
takes.fill(there);

const method: any = [];
Object.defineProperty(method, "map", { get() { return () => there; } });
used(method.map());

const some: string = ["", "0"].join(""), worked: any = [];
Object.defineProperty(worked, some, { get() { return there; } });
used(worked[0]);

// what has been tested may be another afterwards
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
