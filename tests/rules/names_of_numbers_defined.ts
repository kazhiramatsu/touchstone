// open: 9:41, 11:40, 13:44, 20:22
// An array of numbers gets a primitive under a name, a number for its length, and no private member by a store.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), bytes: any = new Uint8Array(2), sized: any = new Uint8Array(2);

Object.defineProperty(bytes, "tag", { value: "x" });
if (typeof bytes.tag === "string") used(there);
Object.defineProperty(bytes, 0, { value: "7" });
if (typeof bytes[0] === "number") used(there);
Object.defineProperty(sized, "length", { value: 1 });
if (typeof sized.length === "number") used(there);
if (typeof sized.length !== "number") used(right());
function right(): any { return new A(); }

class X {
  #v: any = new A();
  static put(o: any, v: any): void { o.#v = v; }
  get(): void { used(this.#v); }
}
try { X.put(bytes, there); } catch { }
const x = new X(); X.put(x, there); x.get();
