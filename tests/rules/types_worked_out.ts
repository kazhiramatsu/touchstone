// open: 10:15, 10:49, 14:61, 15:70, 18:77, 19:116, 23:15, 23:28, 23:44, 23:60, 25:7, 25:56, 26:20, 26:37
// Types that come down to a class only when they are worked out, and another way to say that something is an A.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B(), key: string = "z";
// an interface that extends a class asks for what the class does, through another interface too
interface Wide extends A { extra?: number }
interface Wider extends Wide { more?: number }
interface Plain { a?: string }
function wide(x: Wider): string { return typeof x.a; } wide(bad);
function plain(x: Plain): string { return typeof x.a; } plain(bad);                      // (no class: not asked)
// what is nothing but undefined or null in every case takes nothing away from the rest
type Nullish<F> = F extends true ? undefined : null;
function later<F>(box: { v: A | Nullish<F> }): void { const x = box.v; void x; } later<true>({ v: bad });
function param<T extends undefined>(box: { v: A | T }): void { const x = box.v; void x; } param({ v: bad });
function open<T>(box: { v: A | T }): void { const x = box.v; void x; } open<B>({ v: bad });      // (anything may be a T)
// two things at once, of which neither says it alone
function object<T extends A | string>(box: { v: T & object }): void { const x = box.v; void x; } object({ v: bad });
function narrowed<T extends A | string>(box: { v: T }): void { const v = box.v; if (typeof v === "object") { const x = v; void x; } } narrowed({ v: bad });
// an index signature of a class, whatever names the property; any other object's is asked where it is read
class Bag { [k: string]: A | undefined } interface Sack { [k: string]: A | undefined } class Sack { }
const bag: Bag = new Bag(), sack: Sack = new Sack(), map: Record<string, A> = {};
bag.x = good; bag.x = bad; bag["y"] = bad; bag[key] = bad; sack.x = bad; map["x"] = bad;
// `satisfies` says what `as` says
void (bad satisfies A); void (good satisfies A); void ({ a: "" } satisfies A);
console.log(typeof bag.x?.a, typeof map["x"]?.a);
