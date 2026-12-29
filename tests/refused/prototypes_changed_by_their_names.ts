// no rule: 6:1, 7:1, 8:1, 9:1, 13:1, 14:1, 16:20, 18:1, 19:1
// The prototypes that every array, text and function inherits from are asked for what they have, and given nothing that they may have themselves: not by a method that
// is called for them by its path either.
class B { b = 1; }
const n: number = Math.floor(0.5), P: any = Array.prototype;
Array.prototype.push(new B() as never);
Array.prototype?.fill(new B() as never);
P[n] = new B();
Object.assign(P, { k: new B() });
Object.defineProperty(String.prototype, "k", { value: new B() });
Reflect.set(Function.prototype, "k", new B());
(Boolean.prototype as any).k = new B();
(Symbol.prototype as any).__defineGetter__("k", () => new B());
(RegExp.prototype as any).exec = null;
// (what stands under `prototype` in one that Node has and of which something is known here is not like any other from outside)
const other: any = EventTarget.prototype;
console.log(other.k);
RegExp.prototype.test("a");
String.prototype.big();
