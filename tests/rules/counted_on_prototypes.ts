// open: 8:16, 9:23, 10:52, 12:16, 13:23, 15:9, 18:16, 20:23, 21:32, 21:82, 23:16, 24:23, 25:36, 25:55, 28:13, 29:14, 30:15, 31:23, 32:23, 33:23, 34:49, 35:50, 36:51, 40:23, 41:23
// What a class declares on its prototype is not counted: who copies the prototype does not get it. When a descriptor says that
// it is, they do, and nothing else about it has to be in the descriptor.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();

class Method { m(): any { return new B(); } }
Object.defineProperty(Method.prototype, "m", { enumerable: true });
{ const o: any = { ...(Method.prototype as any) }, x: A = o.m(); console.log(x); }

class Getter { get k(): any { got = new B(); return 1; } }
Object.defineProperty(Getter.prototype, "k", { enumerable: true });
console.log(JSON.stringify(Getter.prototype));
{ const x: A = got; console.log(x); }

let set: any = new A();
class Setter { set k(v: any) { set = v; } }
const yes: any = { enumerable: true };
Object.defineProperty(Setter.prototype, "k", yes);
{ const o: any = Object.assign({ __proto__: Setter.prototype }, { k: new B() }), x: A = set; console.log(x, "k" in o, Object.keys({ ...(Setter.prototype as any) })); }

class Worked { m(): any { return new B(); } }
Object.defineProperty(Worked.prototype, ["", "m"].join(""), { enumerable: true });
{ const o: any = Object.assign({}, Worked.prototype), x: A = o.m(); console.log(x); }

// (whatever is true says so)
class One { m(): any { return new B(); } }
class Text { m(): any { return new B(); } }
class Thing { m(): any { return new B(); } }
Object.defineProperty(One.prototype, "m", { enumerable: 1 as any });
Object.defineProperty(Text.prototype, "m", { enumerable: "no" as any });
Object.defineProperty(Thing.prototype, "m", { enumerable: { } as any });
{ const o: any = { ...(One.prototype as any) }, x: A = o.m(); console.log(x); }
{ const o: any = { ...(Text.prototype as any) }, x: A = o.m(); console.log(x); }
{ const o: any = { ...(Thing.prototype as any) }, x: A = o.m(); console.log(x); }

// neither what says nothing of it, nor what says no
class Not { m(): any { return new B(); } n(): any { return new B(); } }
Object.defineProperty(Not.prototype, "m", { writable: false });
Object.defineProperty(Not.prototype, "n", { enumerable: false });
{ const o: any = { ...(Not.prototype as any) }; if (o.m || o.n) { const x: A = o.m(), y: A = o.n(); console.log(x, y); } console.log("m" in o, "n" in o); }
