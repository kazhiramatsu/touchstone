// open: 6:43, 6:46, 6:49, 14:38, 14:54, 14:68, 15:7, 15:23, 15:90, 15:141, 16:7, 16:23, 20:7, 20:22, 20:35, 20:70, 21:7, 21:31, 21:69, 21:149, 22:28, 22:75, 22:77, 22:103, 22:105, 24:81, 25:107, 25:137, 28:142, 28:163, 28:185, 28:201, 33:28, 33:46, 34:34, 34:70, 37:8, 37:14, 37:20, 37:27, 37:33, 38:7, 38:70, 40:35, 40:72, 40:72, 40:73, 41:104, 42:155
// A method or an accessor whose name is worked out may stand under every name: in a literal, on a class's prototype, on the class
// itself. Its getter runs wherever a property is read, its setter where one is stored, and what was there before counts too.
class A { a = 1; }
class B { b = 2; }
const names: string[] = ["m", "v", "s"], [m, v, s] = names as [string, string, string], S = Symbol("s"), T = Symbol("t");
class C {
  [m](): any { return new B(); } get [v](): any { return this; } set [s](x: any) { got = x; }
  static [m](): any { return new B(); } static get [v](): any { return this; } static set [s](x: any) { got = x; }
  [S](): any { return new B(); } get [T](): any { return new B(); }
  kept(): any { return new A(); }
}
let got: any = new A();
const c: any = new C(), at: any = C, own: A = c.m(), its: A = c.v, none: A = c.other, kept: A = c.kept(); console.log(own, its === c, none, kept);
const of: A = at.m(), self: A = at.v; console.log(of, self === at); c.s = new B(); const set: A = got; got = new A(); at.s = new B(); const again: A = got; console.log(set, again);
const by: A = c[S](), read: A = c[T]; console.log(by, read, m in c, "z" in c, S in c, Object.keys(c));

// the same in a literal, where the getter shows in a copy, in a list of the values and in a text
const o: any = { [m]() { return this; }, get [v]() { return new B(); }, set [s](x: any) { got = x; }, get [S]() { return new B(); } };
const om: A = o.m(), ov: A = o.v, os: A = o[S]; o.s = new B(); const stored: A = got; console.log(om === o, ov, os, stored);
const copied: A = { ...o }.v, assigned: A = Object.assign({}, o).v, listed: A = Object.values(o)[1] as any, [, [, entry]]: any = Object.entries(o), paired: A = entry; console.log(copied, assigned, listed, paired, JSON.stringify(o));
for (const k in o) { const x: A = o[k]; console.log(k, typeof x); } const { v: taken }: { v: A } = o, { [v]: worked }: { [k: string]: A } = o; console.log(taken, worked);
// (what is stored without a setter stands there, and who has a setter under any name may have it under this one)
const both: any = { set [s](x: any) { got = x; } }; both.plain = new B(); const plain: A = both.plain; console.log(plain);
const gives: any = { get [m]() { return function (this: any, x: any): any { got = x; return this; }; } }, called: A = gives.m(new B()), handed: A = got; console.log(called === gives, handed);
// a number, and what makes a text of itself
let asked: any = new A(); const n: number = names.length, key: any = { toString() { asked = new B(); return "k"; } };
class N { [n](): any { return new B(); } get [n + 1](): any { return new B(); } [key](): any { return new B(); } } const nth: any = new N(), third: A = nth[3](), fourth: A = nth["4"], k: A = nth.k(), who: A = asked; console.log(third, fourth, k, who);

// what a class below has counts for what is typed with the one above, and a constructor's store reaches a setter below
class Up { m(): any { return new A(); } v: any; constructor() { (this as any).s = new B(); } }
class Down extends Up { override [m](): any { return new B(); } set [s](x: any) { sent = x; } } let sent: any = new A();
const up: Up = new Down(), over: A = up.m(), through: A = sent; console.log(over, through);
class Static extends C { } const inherited: A = (Static as any).m(), selves: A = (Static as any).v; console.log(inherited, selves === Static);

// the library asks for such a member as for any other
const [then, next, value, done, toJSON] = ["then", "next", "value", "done", "toJSON"] as [string, string, string, string, string];
const waited: A = await ({ [then](f: any) { f(new B()); } } as any), late: A = await ({ get [then]() { return (f: any) => f(new B()); } } as any); console.log(waited, late);
const steps: any = { [Symbol.iterator]() { let i = 0; return { [next]() { return { get [value]() { return new B(); }, get [done]() { return i++ > 0; } }; } }; } };
for (const step of steps) { const x: A = step; console.log(x); } const [first]: A[] = steps; console.log(first);
let told: any = new A(); console.log(JSON.stringify({ [toJSON]() { told = this; return 1; } })); const teller: A = told; console.log(typeof teller);
class Kept extends Map<any, any> { [names.at(-1) + "et"](_k: any, x: any): any { got = x; return this; } } got = new A(); new Kept([[1, new B()]]); const put: A = got; console.log(put);
// in part: 6:89, 6:106, 40:72
