// open: 7:12, 7:32, 7:52, 7:72, 7:92, 7:112, 7:132, 7:152, 7:172, 8:11, 9:7, 9:80, 9:90, 10:7, 10:39, 10:74, 10:121, 12:7, 12:51, 13:7, 13:55, 14:33, 14:57, 14:73, 15:77, 16:7, 16:39, 17:65, 18:110, 19:13
// The ways by which code from outside gets from what it is given to more: each has a class, an object or a function of its own here,
// and what is found by one way alone is found by that.
// @ts-ignore
import { first, named, marked, listed, getter, setter, made, of, up, runs, gives, thrown, caught, kept } from "data:text/javascript,const d = (o, k) => Object.getOwnPropertyDescriptor(o, k); export const first = (o) => o[1], named = (o) => o.name, marked = (o) => o[Object.getOwnPropertySymbols(o)[0]], listed = (o) => Object.values(o)[0], getter = (o) => d(o, 'x').get, setter = (o) => d(o, 'x').set, made = (o) => o.constructor, of = (C) => C.prototype.method, up = (o) => Object.getPrototypeOf(o), runs = (f) => { f.call(up); }, gives = (f) => f(), thrown = (f) => { try { f(); } catch (e) { return e; } }, caught = (f, x) => { try { f(); } catch { throw x; } }, kept = (name) => process.listeners(name)[0].own;";
class A { a = 1; }
class N1 { n = 1; } class N2 { n = 2; } class N3 { n = 3; } class N4 { n = 4; } class N5 { n = 5; } class N6 { n = 6; } class N7 { n = 7; } class N8 { n = 8; } class N9 { n = 9; }
class C { method(): any { return 1; } }
const seen: string[] = [], see = (...xs: any[]): void => { for (const x of xs) seen.push(typeof x === "function" ? x.name : x instanceof Object ? x.constructor.name : typeof x); };
const x1: A = first({ 1: new N1() }), x2: A = named({ name: new N2() }), x3: A = marked({ [Symbol("own")]: new N3() }), x4: A = marked({ [Symbol.iterator]: new N4() }); see(x1, x2, x3, x4);
// (a function of the library's that the program has put there comes back)
const x5: A = listed({ at: Array.prototype.at }), x6: A = marked({ [Symbol.iterator]: Array.prototype.values }); see(x5, x6);
const x7: A = getter({ get x(): any { return 1; } }), x8: A = setter({ set x(_: any) { } }); see(x7, x8);
const above: any = { kept: 1 }, x9: A = made(new N5()), x10: A = of(C), x11: A = up(Object.create(above)); see(x9, x10); console.log((x11 as any) === above);
let self: any = new A(); runs(function (this: any) { self = this; }); const x12: A = self; see(x12);
const x13: A = gives(() => new N6()), x14: A = thrown(() => { throw new N7(); }); see(x13, x14);
try { caught(() => { throw 1; }, new N8()); } catch (e) { const x15: A = e as any; see(x15); }
const listener: any = (): void => { }; listener.own = new N9(); process.on("custom" as any, listener); const x16: A = kept("custom"); see(x16);
console.log(seen.join(" "));
