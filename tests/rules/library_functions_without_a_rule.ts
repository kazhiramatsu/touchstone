// open: 4:11, 5:11, 9:33, 10:45, 10:52, 12:76, 12:111, 12:127, 13:64, 15:33, 15:43, 17:38, 17:97, 20:7, 20:28, 22:7, 22:51, 22:59, 22:90, 22:104, 27:39, 27:55, 27:122, 29:52, 29:123, 31:7, 31:123, 31:187, 33:1, 33:1, 33:72
// What the library has and has no rule of its own is taken for code that nobody knows: what it is given has gone out, it calls
// the functions among that with any of it, and what it gives may be any of it too.
class A { a = 1; }
class B { b = 2; }
// (a function in whose hands anything may be is not shown)
const show = (...xs: any[]): void => { for (const x of xs) console.log(x instanceof A || x instanceof B ? x : typeof x); };
const e: any = new AggregateError([new B()], "x"), more: any = new AggregateError(...([[new B()]] as [any]));
if (e instanceof Error) { const a: A = e.errors[0]; show(a); }
if (more instanceof AggregateError) { const a: A = more.errors[0]; show(a); }
// what is grouped, by a function that is called with each
const g: any = Object.groupBy([new B(), new A()], (x: any): any => { const a: A = x; show(a); return "k"; }), a1: A = g.k[0], a2: A = g.k.at(-1);
const m: any = Map.groupBy([new B()], (x: any): any => { const a: A = x; return a; });
show(a1, a2);
for (const [k, v] of m) { const a: A = k, b: A = v[0]; show(a, b); }
// what is kept, and code that is a text
const w: any = new WeakRef(new B()), a3: A = w.deref(), f: any = new Function("x", "return x"), a4: A = f(new B());
show(a3, a4);
// with a receiver, and what is made for another class than the one whose constructor runs
const r: A = Reflect.get({ get a(): any { return this.k; } }, "a", { k: new B() }), to: any = {};
Reflect.set({}, "a", new B(), to);
const a5: A = to.a, made: any = Reflect.construct(class { b = new B(); } as any, [], A), a6: A = made, a7: A = made.b;
show(r, a5, a6, a7);
// a function of the library's as a value, a `this` that is given to one, and what is borrowed twice
class Own { x: any; constructor(n: any) { this.x = n; } static from: any; }
Own.from = Array.from;
const own: any = Own.from([new B()]), a8: A = own[0], a9: A = own, list: any = Array.from.call(Array, [new B()] as any), b1: A = list[0];
show(a8, a9, b1);
const all: any = { of: Array.of, 1: Object.keys }, b2: A = all.of(new B())[0], keys: any = (Object.keys as any)(new B()), b3: A = keys[0];
show(b2, b3);
const b4: A = Function.prototype.call.call(function (this: any, x: any): any { return [this, x]; }, new B(), new A())[0], b5: A = Function.prototype.apply.call((x: any): any => x, null, [new B()]);
show(b4, b5);
Promise.resolve.call(Promise, new B() as any).then((x: any) => { const a: A = x; show(a); });
console.log(typeof new Intl.Collator().compare);
// in part: 34:20
