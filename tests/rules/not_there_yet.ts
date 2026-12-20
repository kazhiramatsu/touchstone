// open: 7:128, 7:172, 7:213, 9:102, 12:39, 12:96, 12:152, 14:75, 14:154
// What an object may lack although its class has it: a private method until the classes above have made the object, or for
// good where another evaluation of the class made it; what is behind a setter alone; and a method that only a type promises.
class A { a: string = "a"; }
let out = ""; const see = (x: any): void => { out += x instanceof A ? "a" : "b"; };
class Base { constructor() { Derived.look(this); } }
class Derived extends Base { #m(): void { } get #g(): number { return 1; } static look(o: any): void { if (!(#m in o)) { const x: A = o; see(x); } if (!(#g in o)) { const x: A = o; see(x); } if (#m in o) { const x: A = o; see(x); } } }
Derived.look(new Derived());
const make = (): any => class C { #m(): void { } static look(o: any): void { if (!(#m in o)) { const x: A = o; see(x); } } };
make().look(new (make())());
const o: any = { set toString(_: any) { }, set valueOf(_: any) { }, get toLocaleString(): any { return 1; } };
if (o.toString === undefined) { const x: A = o; see(x); } if (o.valueOf === undefined) { const x: A = o; see(x); } if (o.toLocaleString === 1) { const x: A = o; see(x); }
interface P { m?(): number; n?: { k(): number } } class P { }
class D extends P { look(o: any): void { if (o.n === super.m?.()) { const x: A = o; see(x); } } same(o: any): void { if (o.n === super["m"]?.()) { const x: A = o; see(x); } } }
new D().look({ b: "b" }); new D().same({ b: "b" });
console.log("", out);
