// open: 8:11, 11:9, 17:9, 24:9, 30:9, 35:29, 38:9, 46:9
// With `%o` Node shows a class with its `prototype` and that with its `constructor`, and asks each what it asks of all that it
// shows. The class that it names is the first on the way up whose name is not "", and it names the one above a class too.
class A { a = 1; }
class B { b = 2; }

let prototype: any = new A();
class C { get href(): string { if (this === D.prototype) prototype = new B(); return "C"; } }
class D extends C { d = 1; }
console.log("%o", D);
{ const x: A = prototype; console.log(x); }

let constructed: any = new A();
class First { get href(): string { constructed = new B(); return "first"; } }
class Holds { static held = new First(); }
console.log("%o", Holds.prototype);
{ const x: A = constructed; console.log(x); }

let above: any = new A();
class Named { static get name(): string { above = new B(); return "Named"; } }
class Nameless { static name: string = ""; n = 1; }
Object.setPrototypeOf(Nameless.prototype, Named.prototype);
console.log(new Nameless());
{ const x: A = above; console.log(x); }

let base: any = new A();
class Base { static get name(): string { if (this === Base) base = new B(); return "Base"; } }
class Over extends Base { static override name: string = "Over"; }
console.log(Over);
{ const x: A = base; console.log(x); }

// (an accessor says nothing of whose instance it is, and Node does not run it)
let text: any = new A();
class Over2 { static get name(): any { return { toString(): string { text = new B(); return "Over2"; } }; } }
class Below extends Over2 { get ["constructor"](): any { return undefined; } }
Object.defineProperty(Below, "name", { value: "Below" });
console.log(new Below());
{ const x: A = text; console.log(x); }

// (without it a class is shown with neither)
let quiet: any = new A();
class Second { get href(): string { if (this === Third.prototype) quiet = new B(); return "second"; } }
class Third extends Second { static held = 1; }
console.log(Third);
console.log("%O", Third, new Third());
{ const x: A = quiet; console.log(x); }
