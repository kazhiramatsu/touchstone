// open: 8:7, 12:7, 12:15, 12:68, 12:76, 12:104, 17:7, 17:22, 17:37, 17:63, 17:105, 21:7, 21:44, 25:7, 25:71, 26:52, 27:37, 28:36, 29:13, 29:33, 29:56
// `call`, `apply` and `bind` of what the library has: of a name, of a method read from a literal, an array or a text, and of what
// one of the library's classes gives.
class A { a = 1; }
class B { b = 2; }
console.log(Math.max.apply(null, [1, 2]), Math.max.call(null, 1, 2), Math.max.bind(null, 5)(2), Reflect.apply(Math.max, null, [1, 9]), Date.now.bind(Date)() > 0);
const log = console.log.bind(console), out = console; log("%s", new A()); console.log.apply(console, ["x", new A()]); out.log("y");
const b1: A = Object.assign.call(null, new B(), new A()) as any, a1: A = Object.assign.apply(null, [new A(), new B()]) as any;
console.log(Object.keys.call(null, new A()), Array.isArray.apply(null, [[]]), JSON.stringify.call(JSON, new A()));
// of a literal that has nothing itself
const like: any = { length: 2, 0: new A(), 1: new B() };
const a2: A = [].slice.call({ length: 1, 0: new A() } as any)[0]!, b2: A = [].slice.call(like, 1)[0]!, b3: A = ([] as any[]).map.call(like, () => new B())[0] as any;
console.log({}.toString.call(new A()), {}.hasOwnProperty.call(new A(), "a"), "".trim.call(" x "), (0).toFixed.call(3, 1));
// of an array, whose own the method then is not, and of a text and a number
const xs: any = [new A()], ys: any = [], push = xs.push, up = "x".toUpperCase, at: any = xs.at;
xs.push.apply(xs, [new B()]); push.call(ys, new B()); Reflect.apply(xs.push, ys, xs); xs["push"].bind(ys, new B())(new A());
const b4: A = xs[1], b5: A = ys[0], b6: A = at.call(like, 1), b7: A = xs.concat.bind(xs)([new B()])[2], a3: A = xs.slice.call([new A()], 0)[0];
console.log(up.call("abc"), "abc".slice.call("hello", 1), (5).toString.call(255, 16), xs.hasOwnProperty.call(xs, "0"), ys.length);
// (one that the program has under the name is what is called)
const mine: any = { push: (x: any): any => x, slice: 1 }, any: any = [mine, xs, "text"];
const b8: A = mine.push.call(ys, new B()), b9: A = any[0].push.call(ys, new B());
for (const s of any) try { console.log(typeof s.slice.call([1], 0)); } catch (e) { console.log(e instanceof TypeError); }
// of what one of the library's classes gives
const m: any = new Map<any, any>([["k", new B()]]), n: any = new Map(), s: any = new Set([new A()]), t: any = new Set();
const b10: A = m.get.call(m, "k"); m.set.call(n, "k", new B()); const b11: A = n.get("k"); m.set.bind(n)("l", new A());
s.add.call(t, new B()); for (const x of t) { const b12: A = x; void b12; } s.forEach.apply(s, [(x: any): void => { const a5: A = x; void a5; }]);
const it: any = [new B()].values(), b13: A = it.next.call(it).value, p: any = Promise.resolve(new B());
p.then.call(p, (x: any) => { const b14: A = x; console.log(b14 instanceof B); });
console.log([a1, a2, a3].every((x) => x instanceof A), [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b13].every((x: any) => x instanceof B));
// in part: 7:40, 7:119
