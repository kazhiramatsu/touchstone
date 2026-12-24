// open: 5:12, 5:47, 5:124, 7:34, 8:39, 8:39, 8:80, 9:30, 9:30, 10:22, 10:22, 11:30, 11:30, 14:25, 15:7, 15:57, 15:73, 15:97, 16:7, 16:25, 16:39, 16:39, 16:39, 16:71, 16:79, 16:79, 16:106, 16:114, 16:114, 17:7, 17:75, 17:83, 17:83, 17:111, 17:111, 18:107, 18:134, 20:28, 20:28, 20:51, 21:46, 21:46, 21:70, 22:46, 22:71, 23:60, 23:83, 24:68, 24:68, 28:7, 28:58, 28:85, 29:59, 29:100, 34:55, 35:55, 37:51, 39:13
// `call`, `apply` and `bind` of what is written in a class or an object, and what such a call does to what was tested.
class A { a = 1; }
class B { b = 2; }
class Up { me(_x?: any): any { return this; } give(x: any): any { return x; } static of(x: any): any { return x ?? this; } get made(): any { return this; } }
class Down extends Up {
  held: any = new A(); own: any; #hidden(x: any): any { return x; }
  constructor() { super(); this.own = this.give.bind(this, new B()); this.me = this.me.bind(this); }
  give(x: any): any { return super.give.call(new B(), x); }
  up(): any { return super.me.call(new B()); }
  mine(x: any): any { return this.#hidden.call(new B(), x); }
  loses(this: any): void { this.held = new B(); }
}
const d = new Down(), { me } = d;
const b1: A = d.give(new B()), a1: A = d.give(new A()), b2: A = d.up(), b3: A = d.own(new A()), b4: A = d.mine(new B()), a2: A = d.mine(new A());
const own: Down = me(), other: Down = Up.prototype.me.call(new Up()), b5: A = Up.of.call(null, new B()), b6: A = Up.of.call(new B() as any, undefined);
const made = Object.getOwnPropertyDescriptor(Up.prototype, "made")!.get!, b7: A = made.call(new B()), a3: A = made.call(new A());
const o: any = { m(this: any): any { return this; }, get g(): any { return (x: any) => x; }, v: d.give }, b8: A = o.m.call(new B()), b9: A = o.g.call(null, new B()), a4: A = o.m.bind(new A())();
// what was tested before the call is read anew behind it
if (d.held instanceof A) { d.loses.call(d); const b10: A = d.held; console.log(b10 instanceof B); }
d.held = new A(); if (d.held instanceof A) { d.loses.apply(d); const b11: A = d.held; console.log(b11 instanceof B); }
d.held = new A(); if (d.held instanceof A) { d.loses.bind(d)(); const b12: A = d.held; console.log(b12 instanceof B); }
d.held = new A(); if (d.held instanceof A) { Reflect.apply(d.loses, d, []); const b13: A = d.held; console.log(b13 instanceof B); }
d.held = new A(); if (d.held instanceof A) { const a5: A = d.held; d.loses.call(d); console.log(a5 instanceof A); }
// an object may have a method of one of these names, or a getter
class Own { call(x: any): any { return x; } apply(_x: any): any { return new B(); } }
const c: any = new Own(), g: any = { get bind(): any { return () => new B(); }, call: 1 };
const b14: A = c.call(new B()), a6: A = c.call(new A()), b15: A = c.apply(new A()), b16: A = g.bind(new A());
const both: any = [c, (_t: any, y: any): any => y]; const b17: A = both[0].call(new B(), new A()), b18: A = both[1].call(new A(), new A(), new B());
const h: any = { get bind(): any { return () => new A(); } }, a8: A = h.bind(new B());
try { g.call(new A()); } catch (e) { console.log(e instanceof TypeError); }
// what a generator and an async function do for a `this` that is given to them
function* steps(this: any, x: any): any { yield this; yield x; }
for (const s of steps.call(new A(), new A())) { const a7: A = s; void a7; }
for (const s of steps.bind(new B())(new A())) { const b19: A = s; void b19; }
async function later(this: any): Promise<any> { return this; }
void later.call(new B()).then((x: any) => { const b20: A = x; console.log(b20 instanceof B); });
console.log([a1, a2, a3, a4, a6, a8].every((x) => x instanceof A), own === d, other instanceof Down, b6 instanceof B);
console.log([b1, b2, b3, b4, b5, b7, b8, b9, b14, b15, b16, b17, b18].every((x: any) => x instanceof B));
// in part: 17:14
