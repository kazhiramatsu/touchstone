// open: 10:13, 10:52, 11:15, 11:49, 15:19, 15:61, 15:65, 15:94, 16:37, 16:70, 16:74, 17:35, 17:79, 17:83, 17:104, 18:36, 18:72, 18:76, 21:39, 21:77, 21:81, 22:41, 22:70, 22:74, 22:116, 25:54, 26:15, 26:28, 26:44, 26:60, 26:74, 26:74, 28:7, 28:56, 29:20, 29:37, 29:37
// Types that come down to a class only when they are worked out, and another way to say that something is an A.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B(), key: string = "z";
// an interface that extends a class asks for what the class does, through another interface too
interface Wide extends A { extra?: number }
interface Wider extends Wide { more?: number }
interface Plain { a?: string } interface Of<T> extends A { of?: T }
function of(x: Of<number>): string { return typeof x.a; } of(bad);
function wide(x: Wider): string { return typeof x.a; } wide(bad);
function plain(x: Plain): string { return typeof x.a; } plain(bad);                      // (no class: not asked)
// what is nothing but undefined or null in every case takes nothing away from the rest
type Nullish<F> = F extends true ? undefined : null;
function later<F>(box: { v: A | Nullish<F> }): void { const x = box.v; void x; } later<true>({ v: bad });
function param<T extends undefined>(box: { v: A | T }): void { const x = box.v; void x; } param({ v: bad });
function one<T extends undefined>(box: { v: A | (T & object) }): void { const x = box.v; void x; } one({ v: bad });
function none<T extends undefined>(box: { v: null | T }): void { const x = box.v; void x; } none({ v: bad });      // (nor does it ask for any)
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
