// open: 6:11, 7:11, 8:52, 8:52, 10:67, 11:92, 13:84, 16:68, 19:7, 19:26, 19:46
// An accessor that the program puts on something from outside is for whoever has that, and one that comes from there gets the object
// that it is asked for. What a descriptor then gives for it is the function itself, which nobody here has seen.
// @ts-ignore
import { make, get, ask } from 'data:text/javascript,export const make = () => ({ z: 1 }); export const get = function () { return this.b; }; export const ask = (x) => x.mine;';
class A { a = 1; }
class B { b = 2; }
const see = (...xs: any[]): void => console.log(...xs.map((x) => (x instanceof A ? "A" : x instanceof B ? "B" : typeof x)));
const o: any = { b: new B() }; let self: any = new A();
Object.defineProperty(o, "k", { get, configurable: true }); const k: A = o.k; see(k);
const found: any = Object.getOwnPropertyDescriptor(o, "k"); if (found.get === get) { const x: A = new B() as any; see(x); }
// (it goes on with its descriptor)
const other: any = { b: new A() }; Object.defineProperty(other, "k", found); const l: B = other.k; see(l);
// a class gives nothing, but it is there
Object.defineProperty(o, "class", { get: A as any, configurable: true }); try { see(o.class); } catch (e) { console.log(e instanceof TypeError); }
const its: any = Object.getOwnPropertyDescriptor(o, "class")!.get, made: B = new its(); see(made);
// and the program's own is called by whoever has the thing
const to: any = make(); Object.defineProperty(to, "mine", { get() { self = this; return new B(); } });
const mine: A = to.mine, asked: A = ask(to), me: A = self; see(mine, asked, me);
// in part: 16:18
