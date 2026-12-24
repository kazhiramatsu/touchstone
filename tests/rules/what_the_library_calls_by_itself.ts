// open: 10:50, 14:55, 16:40
// Some functions that were handed over are called whenever the library does a certain thing, with whatever it is given for that.
import { createHook } from "node:async_hooks";
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h0 = new H(), h1 = new H(), h2 = new H(), none = async (): Promise<void> => { };
process.stdout.on("newListener", () => { h0.p = new B(); });
if (h0.p === undefined) { console.log("x"); used(h0.p); }
// (every promise, and every timer)
let then: () => void = () => { h1.p = new B(); };
const hook = createHook({ init() { then(); } }).enable();
if (h1.p === undefined) { setTimeout(String, 1); used(h1.p); }
then = (): void => { h2.p = new B(); };
if (h2.p === undefined) { none(); used(h2.p); }
hook.disable();
