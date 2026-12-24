// open: 19:9, 24:25, 26:9, 31:23, 31:23, 33:9, 38:23, 42:9, 47:23, 49:9, 54:9, 60:23, 145:5, 145:5, 145:5, 145:5, 145:5, 145:5
// What printing asks of a prototype and of what inherits from one: an error's name is made a text even where it is the
// prototype that is shown, what the library shows of its own is what stands there now, and `%o` shows what is on the
// prototypes and a class's own.
class A { a = 1; }
class B { b = 2; }
/** Something that is shown by what the program has written. */
const asked: any[] = [new A(), new A(), new A(), new A(), new A(), new A()];
class Each extends Set<any> {
  at: number;
  constructor(at: number) { super([1]); this.at = at; }
  override [Symbol.iterator](): any { asked[this.at] = new B(); return super[Symbol.iterator](); }
}

let text: any = new A();
class Failed extends Error { }
(Failed.prototype as any).name = { toString(): string { text = new B(); return "Failed"; }, length: 1 };
console.log(Failed.prototype);
{ const x: A = text; console.log(x); }

let encoding: any = new A();
class First extends Set<any> { override [Symbol.iterator](): any { encoding = new B(); return super[Symbol.iterator](); } }
class Coder extends TextEncoder { }
Object.defineProperties(Coder.prototype, { encoding: { value: new First([1]) } });
console.log(new Coder());
{ const x: A = encoding; console.log(x); }

let buffer: any = new A();
class Second extends Set<any> { override [Symbol.iterator](): any { buffer = new B(); return super[Symbol.iterator](); } }
class View extends DataView { }
Object.defineProperty(View.prototype, ["buf", "fer"].join(""), { value: new Second([1]) });
console.log(new View(new ArrayBuffer(1)));
{ const x: A = buffer; console.log(x); }

let hidden: any = new A();
class Third extends Set<any> { override [Symbol.iterator](): any { hidden = new B(); return super[Symbol.iterator](); } }
class Holds { c = 1; }
Object.defineProperty(Holds.prototype, "w", { value: new Third([1]) });
console.log(new Holds());
console.log("%O", new Holds());
console.log("%o", new Holds());
{ const x: A = hidden; console.log(x); }

let below: any = new A();
class Fourth extends Set<any> { override [Symbol.iterator](): any { below = new B(); return super[Symbol.iterator](); } }
class Has { c = 1; }
Object.defineProperty(Has.prototype, "w", { value: new Fourth([1]) });
console.log("%o", Has);
{ const x: A = below; console.log(x); }

let over: any = new A();
class Fifth extends Set<any> { override [Symbol.iterator](): any { over = new B(); return super[Symbol.iterator](); } }
console.log("%o", { __proto__: { __proto__: { deep: new Fifth([1]) } } });
{ const x: A = over; console.log(x); }

// (without it they are not looked at)
let quiet: any = new A();
class Sixth extends Set<any> { override [Symbol.iterator](): any { quiet = new B(); return super[Symbol.iterator](); } }
class Quiet { c = 1; }
Object.defineProperty(Quiet.prototype, "w", { value: new Sixth([1]) });
console.log(new Quiet(), "%o");
console.log("%o", [1].values(), (async function* (): any { })(), () => 1, Math.max, process.argv.length, [[2]]);
{ const x: A = quiet; console.log(x); }
