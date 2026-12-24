// open: 7:12, 7:32, 7:52, 8:81, 9:86, 10:138
// An accessor from outside gets hold of the object that it is asked for and of what is stored there, as nobody else does here. A
// class as an accessor gives nothing, but it is there.
// @ts-ignore
import { get, set, back } from 'data:text/javascript,let held; export const get = function () { return this.b; }, set = (x) => { held = x; }, back = () => held;';
class A { a = 1; }
class B1 { b = 1; } class B2 { b = 2; } class B3 { b = 3; }
const o1: any = { b: new B1() }; Object.defineProperty(o1, "k", { get }); const x1: A = o1.k;
const o2: any = { }; Object.defineProperty(o2, "k", { set }); o2.k = new B2(); const x2: A = back();
const o3: any = { }; Object.defineProperty(o3, "k", { get: B3 as any }); const its: any = Object.getOwnPropertyDescriptor(o3, "k")!.get, x3: A = new its();
console.log(x1, x2, x3);
// in part: 10:91
