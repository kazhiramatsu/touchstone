// open: 6:40, 6:65, 6:91, 8:47, 10:73, 10:97, 13:88, 14:40, 15:1, 15:62, 18:83, 19:63, 22:49, 24:143, 28:31, 29:72, 32:55, 32:76, 34:7, 34:8, 34:52, 35:50, 36:45, 36:91, 40:45, 41:9, 41:10, 41:40, 41:73, 41:115, 42:41, 42:110, 42:141, 42:148, 42:157, 45:63, 45:128, 46:105, 46:106, 50:170
// `arguments` is an object with all that a call was given, beyond the parameters too: one for the whole call, with the elements
// under their numbers and nothing of an array's.
class A { a = 1; }
class B { b = 2; }
function given(one: any): void { const first: A = arguments[0], second: A = arguments[1], none: A = arguments[9]; console.log(first, second, none, one, arguments.length); }
(given as any)(new A(), new B());
function several(...all: any[]): void { const x: A = arguments[1]; console.log(x, all.length); } several(1, new B());
// (one that a call has not been given is not there, whatever the parameter has got since)
function late(a?: any): any { a = new B(); return arguments[0]; } const was: A = late(new A()), gone: A = (late as any)(); console.log(was, gone);

// the same object wherever the function names it, and another for another call
function kept(): any { (arguments as any).own = new B(); arguments[0] = new B(); const own: A = (arguments as any).own; console.log(own, arguments === arguments); return arguments; }
const k: any = (kept as any)(new A()), first: A = k[0]; console.log(first, k === (kept as any)(1), k.own === (kept as any)(1).own, k instanceof Object, Array.isArray(k), typeof k, `${k}`);
function counts(): number { return arguments.length; } const n: number = (counts as any)(1, 2); console.log(n);

// an arrow function sees that of the function around it, and a parameter's default value that of its own
function around(): any { return [1].map(() => (() => arguments[0])())[0]; } const outer: A = (around as any)(new B()); console.log(outer);
function byDefault(a = arguments[1]): any { return a; } const by: A = (byDefault as any)(undefined, new B()); console.log(by);
// so does a member's name that is worked out, of the function around the class
function named(): any { class K { static [arguments[0]] = 5; [arguments[1]](): any { return arguments[0]; } } return K; }
const K: any = (named as any)("five", "gives"), gives: A = new K().gives(new B()); console.log(K.five, gives);
// (at the top of the module there is none)
let none: any = new A(); try { console.log(arguments.length); } catch (e) { none = new B(); console.log(e instanceof ReferenceError); } const caught: A = none; console.log(caught, typeof arguments);

// every kind of function has it: methods, accessors, constructors, generators and async functions
class C {
  constructor(a: any) { const x: A = arguments[0]; console.log(x, a); }
  get got(): any { return arguments.length; } set got(_v: any) { const v: A = arguments[0]; console.log(v); }
  m(): any { return arguments[0]; } static s(): any { return arguments[0]; }
}
const c: any = new C(new B()); c.got = new B(); const m: A = c.m(new B()), s: A = (C as any).s(new B()); console.log(m, s, c.got);
function* steps(): any { yield arguments[0]; } async function waits(): Promise<any> { return arguments[0]; }
const [step]: A[] = (steps as any)(new B()); const waited: A = await (waits as any)(new B()); console.log(step, waited);
const o: any = { m() { return arguments[0]; } }, om: A = o.m(...[new B()]); console.log(om);
[new B()].forEach(function (): void { const x: A = arguments[0], all: any = arguments[2], y: A = all[0]; console.log(x, y); });

// it is iterated, handed on, copied and looked at as an object is
function listed(): void {
  for (const v of arguments as any) { const x: A = v; console.log(x); }
  const [one]: A[] = arguments as any, xs: A[] = [...arguments as any], from: A[] = Array.from(arguments as any), cut: A[] = Array.prototype.slice.call(arguments);
  const spread: any = { ...arguments }, other: A = spread[0], [, entry]: any = Object.entries(arguments)[0], v: A = entry; console.log(one, xs[0], from[0], cut[0], other, v, Object.keys(arguments), JSON.stringify(arguments), arguments);
}
(listed as any)(new B());
const gets = function (this: any, a: any): any { return a; }, handed: A = (function (this: any): any { return gets.apply(this, arguments as any); } as any)(new B()); console.log(handed);
function replaced(): any { (arguments as any)[Symbol.iterator] = function* () { yield new B(); }; const [x]: A[] = arguments as any; console.log(x); } replaced();
// (its `callee` is an accessor that throws, one function for both)
function called(): void {
  const d: any = Object.getOwnPropertyDescriptors(arguments); console.log(typeof d.callee.get, d.callee.get === d.callee.set, d.length, Object.getOwnPropertyNames(arguments));
  let how: any = new A(); try { console.log((arguments as any).callee); } catch { how = new B(); } try { (arguments as any).callee = 1; } catch { how = new B(); } const x: A = how; console.log(x);
}
called();
// in part: 6:51, 6:77, 6:101, 6:153, 8:54, 10:51, 13:58, 15:36, 18:54, 19:24, 21:63, 21:93, 28:38, 29:27, 29:79, 30:21, 30:62, 33:32, 33:94, 34:7, 35:31, 36:52, 36:77, 41:9, 42:28, 46:105
export {};
