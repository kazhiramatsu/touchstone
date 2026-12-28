// open: 7:11, 11:6, 12:6, 13:6, 14:6, 15:6, 16:6, 17:6, 18:6, 20:6, 22:6, 24:6, 25:6, 26:6, 27:6, 28:6, 30:6, 31:6
// A function of the library's is there once: what the program puts on the one that it has got from outside (`xs.push`) stands under
// every name that leads to it.
// @ts-ignore
import { m, xs } from "data:text/javascript,export const m = new Map([[1, 2]]), xs = [1];";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), get: string = ["g", "et"].join(""), own: any = new Map();
for (const f of [m.get, xs.push, m.hasOwnProperty, ...new Function("return [parseInt, Reflect.construct, Promise.prototype.then, Promise.all]")()] as any[]) f.held = there;
used((Map.prototype.get as any).held);
used((Map.prototype["get"] as any).held);
used((Array.prototype.push as any).held);
used((parseInt as any).held);
used((Reflect.construct as any).held);
used(own.get.held);
used(own["get"].held);
used(own[get].held);
const { get: taken }: any = own;
used(taken.held);
class C { m(): any { return (super.hasOwnProperty as any).held; } }
used(new C().m());
class D extends Map { m(): any { return (super.get as any).held; } }
used(new D().m());
used(Reflect.get(own, "get").held);
used(Object.getOwnPropertyDescriptor(Map.prototype, "get")!.value.held);
used(([].push as any).held);
used(own.hasOwnProperty.held);
const soon: any = Promise.resolve(1), promises: any = Promise;
used(soon.then.held);
used(promises.all.held);
used(new A());
// (one that the program has made itself is not one of those)
const mine: ((x: A) => A)[] = [(x) => x], { 0: first } = mine;
const its = mine[0]!;
used(its(new A()));
used(first!(new A()));
console.log((Map.prototype.get as any).held === there);
// in part: 26:6, 26:38
