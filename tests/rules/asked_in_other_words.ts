// open: 11:63, 15:9, 15:20, 17:14, 18:111, 19:8, 21:10, 21:32, 23:12, 26:7, 26:71, 27:1, 27:1, 28:7, 28:51, 29:1, 29:1, 30:7, 30:33, 30:33, 31:7, 31:66, 31:66, 34:3, 36:36, 39:68, 40:52, 44:21, 45:23
// Places that some type asks something of which is neither the function's own nor the class's.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B(), say = (x: any): any => { console.log(typeof x); return x; };
// which constructor runs is not what the type of a class value says
class Shape { constructor(at: A) { void at; } }
class Loose extends Shape { constructor(_raw: any) { super(new A()); } }
class Same extends Shape { }
new Shape(good); new Same(good); new Loose(bad);                                        // right: that one asks for nothing
const make = (Kind: typeof Shape, at: any): Shape => new Kind(at); make(Shape, good);
make(Loose, bad);                                                                       // (wrong above, at the `new`)
// what stands behind the open part of a tuple is counted from its end, and from where it begins in front of it
const last: (...xs: [...number[], A]) => void = say as any; last(1, 2, good); last(good);
last(1, bad); last(bad);                                                                // wrong, both
const after: (n: number, ...xs: [...string[], A]) => void = say as any; after(1, "", good);
after(1, "", bad);                                                                      // wrong
const middle: (...xs: [A, ...(A | string)[], number]) => void = say as any; middle(good, 1); middle(good, "", bad, 1);      // right: a text will do
middle(bad, 1);                                                                         // wrong
const pairs: (...xs: [number, A] | [string, A, A]) => void = say as any; pairs(1, good); pairs("", good, good);
pairs(1, bad); pairs("", good, bad);                                                    // wrong, both
const open: <T extends unknown[]>(...xs: [...T, A]) => void = say as any; open(bad, 1, good);
open(good, bad);                                                                        // wrong
// a name that a type adds to a class, or an interface of its name
interface Has<T> { v?: T } class Has<T> { n: number = 0; }
const has: Has<A> = new Has<A>(), free: Has<any> = has; free.v = bad; has.v = good;
has.v = bad;                                                                            // wrong
const both: Same & { link?: A } = new Same(good); both.link = good;
both["link"] = bad;                                                                     // wrong
const plain: { link?: A } = {}; plain.link = bad;                                       // right: no class's
const bag: { [k: string]: A } = {}, put = (k: string): void => { bag[k] = bad; }; put("x");      // right: the same
// a function by the type of the place where it stands: under any name, where something else may stand too, with overloads
const table: Record<string, () => A> = { right() { return say(good); },
  wrong() { return say(bad); } };                                                       // wrong
void table["right"]!(); void (table as any).wrong();
const either: (() => A) | string = () => say(bad); void (either as any)();              // wrong
const ways: { (x: number): A; (x: string): A | Same } = (x: any) => say(x ? good : new Same(good)); void ways(1);
const one: { k: "a"; get(): A } | { k: "b"; get(): B } = { k: "b", get() { return say(bad); } }; void one.get();      // right: a "b"
const two: { k: "a"; get(): A } | { k: "b"; get(): B } = { k: "a", get() { return say(bad); } }; void (two as any).get();      // wrong
const self: { [k: string]: (this: A) => void } = { at() { say(1); } }; [0].forEach(self["at"]!, good);
[0].forEach(self["at"]!, bad);                                                          // (wrong above, at `at`)
const some: { (this: A): void; (x: number): void } = function () { say(1); }; [0].forEach(some, bad);      // right: it need not have one
// what is declared twice is asked for both
var twice: any; var twice: A = good; twice = say(bad);                                  // wrong
class Holds { x: any; x: A = say(bad); } void new Holds();                              // wrong
class Below extends Holds { } void new Below();                                         // (asked above)
