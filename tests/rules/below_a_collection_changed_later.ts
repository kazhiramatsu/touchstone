// open: 7:37, 7:133
// A class below a collection gets the method that puts elements into it only later, and then that is called before the class's own fields are there.
class A { a = 1; }
class B { b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
class Later extends WeakMap<B, B> { own = new A(); } (Later.prototype as any).set = function (this: Later, k: B, v: B): any { const x: A = this.own; see(x); return this; }; new Later([[new B(), new B()]]);
console.log(seen.join());
