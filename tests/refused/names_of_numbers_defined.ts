// no rule: 5:1, 6:1, 7:1, 9:31
// The length of an array of numbers is taken for a number, and what it holds under another name for a primitive.
class A { a = 1; }
const one: any = new Uint8Array(1), two: any = new Uint8Array(1), three: any = new Uint8Array(1), four: any = new Uint8Array(1);
Object.defineProperty(one, "length", { value: "x" });
Object.defineProperty(two, "held", { value: new A() });
Object.defineProperty(three, "length", { get: () => new A() });
class Returns { constructor(o: any) { return o; } }
class Below extends Returns { #v = new A(); static read(o: any): any { return o.#v; } }
new Below(four); console.log(Below.read(four));
