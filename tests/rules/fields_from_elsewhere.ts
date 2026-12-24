// open: 6:18, 6:18, 11:55, 11:55, 14:20, 16:17, 16:35, 16:35, 16:68, 20:28, 21:26, 21:86, 23:17, 23:41, 23:73
// Fields that a class has without writing them, by every way its type can have them.
class A { a: string = "a"; }
class B { b: string = "b"; }
const bad: any = new B();
interface Wide { f?: A; m?(): A; n?: number }
// `implements` takes nothing over, and says nothing of where a field comes from
interface Both extends Wide { } class Both implements Wide { } (new Both() as any).f = bad;
// types that TypeScript makes of others: `Record`'s members stand nowhere in the text
interface Picked extends Pick<Wide, "f"> { } class Picked { } (new Picked() as any).f = bad;
interface Recorded extends Record<"r" | "__r", A> { } class Recorded { }
const recorded: any = new Recorded(); recorded.r = bad; recorded.__r = bad;
// what can only be read has a class's type too
interface Getter { get g(): A | undefined } class Getter { } (new Getter() as any).g = bad;
// a base class's field is asked there, and here only when it is another type here
class Base<T> { own: A = new A(); free: T | undefined; constructor(public given?: T) { } }
class Same extends Base<number> { } (new Same() as any).free = bad;
class Other extends Base<A> { } const other: any = new Other(); other.free = bad; other.given = bad; other.own = bad;
// a field of the same type that is written once more is asked for in both classes
class Again extends Same { override own: A = new A(); } (new Again() as any).own = bad;
class Root { constructor(public root: A) { } } class Leaf extends Root { constructor(public override root: A) { super(root); } } (new Leaf(new A()) as any).root = bad;
// its own fields once, also where an interface of its name comes first
interface Own { extra?: A } class Own { own: A | undefined; constructor(public given?: A) { } }
const own: any = new Own(); own.extra = bad; own.own = bad; own.given = bad;
// a parameter is no field because a field has its name
class Holds { own: A = new A(); constructor(own: any) { void own; } } console.log(new Holds(bad).own.a);
