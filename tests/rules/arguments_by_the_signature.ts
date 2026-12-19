// open: 9:11, 12:18, 16:30, 19:103, 25:14, 26:31, 28:128, 28:151, 30:14, 30:52, 31:10, 33:110, 36:34, 38:36, 41:19, 41:73, 41:106, 43:15, 44:7, 44:23, 47:130
// What a call is given is asked for what its signature says where the function that runs may ask for something else.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B();
// the rest of an array's method
const xs: A[] = [];
xs.push(good); xs.unshift(good, good);
xs.push(  bad);
// an overload's signature, over a function that takes anything
function over(x: A): void; function over(x: any): void { console.log("over", typeof x); }
over(good); over(bad);
// a variable with a function of another type than its own
const typed: (x: A) => void = (x: any) => { console.log("typed", typeof x); };
typed(good);
[0].forEach(() => { typed(   bad); });
// an interface's method
interface Sink { put(x: A): void }
const sink: Sink = { put(x: any): void { console.log("sink", typeof x); } }; sink.put(good); sink.put(bad);
// a method that a class below replaces
class Base { m(x: A): void { console.log("base", x.a); } }
class Over extends Base { override m(x: any): void { console.log("below", typeof x); } }
const base: Base = new Over(); base.m(good);
//          (the method of `Base` itself never runs)
base.m(      bad);
new Base().m(good); base["m"](bad);
// the parts of a tuple, each with its own type
const pair: (...ps: [A, number, A?]) => void = (p: any, n: any, q?: any) => { console.log("pair", typeof p, typeof q); }; pair(bad, 1); pair(good, 1, bad);
// a function that has been replaced
let first = (x: A): void => { console.log("first", x?.a); }; first(good); first = (x: any): void => { console.log("second", typeof x); };
first(   bad);
// a variable whose type is another function's, which asks itself; the one that runs does not
const other: typeof own = ((x: any): void => { console.log("other", typeof x); }) as any; other(good); other(bad);
// what comes before the rest has a type of its own, and so has each part of a rest that is a tuple
const some: (n: number, b: B, ...xs: A[]) => void = (_n: any, _b: any, x?: any, y?: any): void => { console.log(typeof x, typeof y); };
some(1, bad); some(1, bad, good, bad);
const parts: (n: number, ...ps: [B, A]) => void = (_n: any, b: any, a: any): void => { console.log(typeof a, typeof b); };
parts(1, bad, good); parts(1, bad, bad);
// not asked a second time: the function that runs asks itself, or the value has been asked where it comes from
function own(x: A): void { console.log("own", x.a); } own(good);
const straight = (x: A): void => { void x; }; straight(bad); (function (x: A): void { void x; })(bad); ((x: A): void => { void x; })(bad);
const held: A = good; over(held); typed(held);
function asks(x: A): void { void x; } asks(bad);
typed(bad as A); over(<A>bad);
// a type that lets other things in asks nothing
function mixed(x: A | string): void; function mixed(x: any): void { console.log("mixed", typeof x); } mixed(bad);
interface Both { (x: A): void; (x: string): void } const both: Both = (x: any): void => { console.log("both", typeof x); }; both(bad); both("text");
