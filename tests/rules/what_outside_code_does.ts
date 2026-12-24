// open: 6:11, 7:11, 10:16, 12:7, 12:35, 14:7, 14:22, 14:36, 14:51, 14:66, 14:82, 16:37, 17:7
// Code that nobody here has read calls what it is given with anything that it has for `this` and for the arguments, stores that
// under any name, into any array, throws it, and gives it back at any time.
// @ts-ignore
import { keep, calls, on, puts, pushes, throws, back, soon, awaits } from "data:text/javascript,let held; export const keep = (x) => { held = x; }, calls = (f) => { f(1, held); }, on = (f) => { f.call(held); }, puts = (o) => { o.any = held; }, pushes = (xs) => { xs[0] = held; }, throws = () => { throw held; }, back = () => held, soon = (f) => { setTimeout(() => f(held), 1); }, awaits = async () => held;";
class A { a = 1; }
class B { b = 2; }
keep(new B());
let first: any = new A(), self: any = new A(), later: any = new A();
calls((_: any, x: A) => { first = x; });
on({ takes(this: any): void { self = this; } }.takes);
soon((x: A) => { later = x; const y: A = later; console.log(y); });
const o: any = { }, xs: any[] = [new A()], f: any = () => 1; puts(o); pushes(xs); puts(f);
const x1: A = first, x2: A = self, x3: A = o.any, x4: A = xs[0], x5: A = back(), x8: A = f.any;
console.log(x1, x2, x3, x4, x5, x8);
try { throws(); } catch (e) { const x6: A = e as any; console.log(x6); }
const x7: A = await awaits(); console.log(x7);
