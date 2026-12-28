// open: 7:18, 8:30, 8:40, 8:46, 12:16, 12:34, 13:50, 19:7, 19:67, 19:88, 20:1, 20:15, 20:15, 20:28, 20:28, 20:57, 20:57, 20:65, 20:75, 20:75, 20:88, 20:88, 22:24, 22:40, 23:35, 25:88, 26:80, 27:43, 27:86, 30:20, 30:48, 30:52, 30:71, 31:23, 35:63
// Places whose type is written somewhere else than where they are.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B();
// fields that an interface of the class's name inherits, or names in another way
interface Wide { x: A; ok?: A }
interface Has extends Wide { ["y"]: A; 0: A; late?: string }
class Has { }
const has: any = new Has(); has.x = bad; has.y = bad; has[0] = bad; has.ok = good; has.late = bad;
// a base class's field, which is an A only in the class below, and a base class's `this`
class Box<T> { v: T | undefined; link: this | undefined; }
class Names extends Box<A> { put(x: any): void { this.v = x; } }
class More extends Names { }
new Names().put(bad); new More().put(good);
(new Names() as any).link = new Box<A>();
// what is stored in a generic's field, under its name or as a text (once: not after a cast that has asked the same; and
// not where the object has no class, though its type is a generic's)
const box: Box<A> = new Box<A>(), any: Box<any> = new Box<any>(), bag: { x?: A } = {}, slot: Slot<A> = {}; interface Slot<T> { v?: T }
box.v = good; box.v = bad; box["v"] = bad; any.v = bad; box.v = bad as A; bag.x = bad; slot.v = bad;
// a function's `this` and what it gives, as the variable or the member declares them that it is written into
const gives: () => A = () => bad; void gives();
const self: (this: A) => number = function () { return 1; }; void [0].map(self, bad);
const arrow: (this: A) => number = () => 1; void [0].map(arrow, bad);      // (which has no `this` of its own)
const either: { (x: 1): A; (x: 2): B } = (x: any): any => (x === 1 ? bad : good); void either(2);      // (each what the other says)
const two: { (x: 1): A; (x: 2): B } = ((x: any) => x === 1 ? bad : good); void two(2);
const both: { m(this: A): A; n(): A } = { m() { return bad; }, n: () => good }; void [0].map(both.m, good); void both.n();
// a type that stands for another in one branch of a conditional type
type Only<T> = T extends A ? { v: T } : never;
function branch<T>(o: Only<T>): string { const x = o.v; return typeof x.a; }
console.log(branch<A>({ v: bad } as any));
// the `this` of a function inside, or of a class, says nothing of the function's own; that of an arrow function does
const outer: any = { m(): any { return function (this: A): any { return this; }; }, n(): any { class K { me(): any { return this; } } return new K(); } };
void outer.m(); void outer.n();
const inner: { b: string; m(): any } & ThisType<A> = { b: "", m() { return (() => this)(); } }; void inner.m();
// in part: 35:7, 35:102
