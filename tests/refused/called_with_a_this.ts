// no rule: 8:15, 9:15, 10:19, 10:58, 10:102, 11:15, 12:15, 13:13, 13:45, 14:49
// What is called with a `this` that is given to it and has no rule: a class, what an object has from the library beside a method of its
// own, a function of the library's that makes what its `this` is, two of these names in a row, a function by a name that nobody
// knows, and what the program made, given to a text's method by such a name.
class A { a = 1; }
class B { b = 2; static call(x: any): any { return x; } }
const f: any = (x: any): any => x, call = ["ca", "ll"].join(""), concat = ["con", "cat"].join(""), replace = ["re", "place"].join("");
const b1: A = (B as any).call(new B());
const b2: A = ({ valueOf(): any { return new B(); } }).valueOf.call(new A()) as any;
const from: any = Array.from.call(Array, [1]), of: any = Array.of.apply(Array, [1] as any), p: any = Promise.resolve.call(Promise, 1);
const b3: A = f.call.call(f, null, new B());
const b4: A = f[call](null, new B());
console.log(("ab" as any)[concat](new B()), ("ab" as any)[replace]("a", () => new B()));
for (const c of [console, { log: f }] as any[]) c.log(new B());
console.log([b1, b2, b3, b4].every((x: any) => x instanceof B), from, of, p);
