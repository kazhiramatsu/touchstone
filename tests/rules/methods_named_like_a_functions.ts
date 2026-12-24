// open: 4:11, 5:11, 7:7, 8:7, 8:15, 8:15, 8:15, 9:7, 10:7, 11:7, 11:47, 12:13, 12:13, 16:7
// What is called by the name of something that every function, object or text has: the class's own where it has one, and by a name
// that nobody knows whichever it is.
class A { a = 1; }
class B { b = 2; static call(x: any): any { return x; } }
const f: any = (x: any): any => x, call = ["ca", "ll"].join(""), concat = ["con", "cat"].join(""), replace = ["re", "place"].join("");
const b1: A = (B as any).call(new B());
const b2: A = ({ valueOf(): any { return new B(); } }).valueOf.call(new A()) as any;
const b3: A = f.call.call(f, null, new B());
const b4: A = f[call](null, new B());
const s1: A = ("ab" as any)[concat](new B()), s2: A = ("ab" as any)[replace]("a", () => new B());
console.log([b1, b2, b3, b4].map((x: any) => x instanceof B), s1, s2);
// a function of the program's that has been given its own `call`
const g: any = (): any => new A();
g.call = (_: any, y: any): any => y;
const b5: A = g.call(null, new B()), b6: A = g();
console.log(b5, b6);
