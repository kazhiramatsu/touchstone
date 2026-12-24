// open: 7:11, 7:32, 7:53, 7:74, 9:70, 9:179, 10:12, 10:57, 10:95, 12:90, 13:61
// What the environment is said to have by a bare name is on the global object, where the program may put another thing by the name; and
// code that nobody has read finds there what the program has put, and may put something there itself.
import { find, put } from "data:text/javascript,export const find = () => globalThis.kept, put = () => { globalThis.put = 7; };";
declare global { var told: any; function twice(x: number): number; }
declare var missing: any;
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; }
const out: any[] = [], say = (v: any): void => { out.push(v); }, g: any = globalThis;
g.told = new C(); { const x: any = told; if (x instanceof C) { const y: A = x as any; say((y as any).c); } } told = new D(); { const x: any = g.told; if (x instanceof D) { const y: A = x as any; say((y as any).d); } }
g.twice = (x: number): any => new B(); { const x: any = twice(1); if (x instanceof B) { const y: A = x as any; say((y as any).b); } }
try { missing; } catch (e) { say(typeof missing); }
(globalThis as any).kept = new A(); { const x: any = find(); if (x instanceof A) { const y: B = x as any; say((y as any).a); } }
put(); { const x: any = g.put; if (x !== undefined) { const y: A = new D() as any; say((y as any).d); } }
console.log(out);
export { };
