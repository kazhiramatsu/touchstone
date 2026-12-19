// open: 21:21, 21:20, 21:44, 21:43, 21:64, 21:63
// What is exported is used inside the module as anything else.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
export function f(x: number): P;
export function f(x: string): P;
export function f(x: unknown): P { return typeof x === "number" ? new A() : new B(); }
export default class K extends P { k = "k"; me(): K { return new K(); } }
export const c: P = new B();
export let v: P = new A();
v = new B();
export enum E { One = 1, Two }
export { c as other };
function local(): P { return c; }
export { local };
const tag: { t: number } = { t: E.Two };
class T { t = E.Two; own = "t"; }
class U { t = E.One; }
const of = (x: T | U): string => x.t === E.Two ? (x as T).own : "";
console.log(String((f(1) as B).b), String((c as A).a), String((v as A).a), new K().me().k, (local() as B).b, tag.t === E.Two, of(new T()), of(new U()));
