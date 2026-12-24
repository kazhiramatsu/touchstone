// open: 7:15, 7:47, 10:14, 10:39, 10:64, 10:91, 10:130, 15:17, 15:35, 21:18, 23:55, 26:44, 26:88, 34:7, 35:13, 39:65, 39:108
// A field's name may be worked out when the class is made: what the field holds is asked all the same, whatever name it has.
class A { a: string = "a"; }
class B { b: string = "b"; }
const x = "x", s: unique symbol = Symbol("s"), any: string = ["y", "z"].join("");

class Fixed { static [x]: A = new B() as any; static [s]: A = new B() as any; static right: A = new A(); }
for (const v of [Fixed[x], Fixed[s], Fixed.right] as any[]) console.log(v.a, v instanceof B);

class Each { [x]: A = new B() as any; [s]: A = new B() as any; [any]: A = new B() as any; [Symbol.iterator]: A = new B() as any; right: A = new A(); }
const each: any = new Each();
for (const v of [each[x], each[s], each[any], each[Symbol.iterator], each.right] as any[]) console.log(v.a, v instanceof B);

// (what it holds later is asked as well)
class Changed { [s]: A = new A(); static [x]: A = new A(); }
const changed: any = new Changed();
changed[s] = new B(); (Changed as any)[x] = new B();
for (const v of [changed[s], (Changed as any)[x]] as any[]) console.log(v.a, v instanceof B);

// an interface of the same name may say what a field with such a name is
interface Told { [s]: A }
class Told { constructor(given: any) { (this as any)[s] = given; } }
console.log(((new Told(new B()) as any)[s] as any).b, new Told(new A())[s].a);

// the name becomes a text once, with the class, and not when an instance is made
const key: any = { toString(): any { const y: A = new B() as any; console.log("asked", y.a); return "k"; } };
class Never { [key]: any = 1; }
console.log(typeof Never);

// `super` in it is that of the code around the class
class P { key(): any { return "x"; } }
class Q { key(): any { return "y"; } }
class Outer extends P { make(): any { class Inner extends Q { [super.key()]: any = new B(); } return new Inner(); } }
const in_x: A = new Outer().make().x;
console.log(in_x.a, (in_x as any) instanceof B);

// (a class itself may have a name of its own in this way, which is asked for where an instance is shown)
const hidden: any = ["na", "me"].join("");
class Hidden { static [hidden]: any = { toString(): any { const y: A = new B() as any; console.log("name", y.a); return "Shown"; } }; }
console.log(new Hidden());
// in part: 5:16
