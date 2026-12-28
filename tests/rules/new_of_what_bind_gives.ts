// open: 7:109, 8:7, 21:71, 21:93, 24:71
// `new` of what `bind` has made is `new` of what it was made of, without the `this` that it was given: that one makes the object.
class Kept { kept = 1; }
function Pair(this: any, a: any, b?: any): void { this.a = a; this.b = b; }
const kept: any = new Kept(), Half: any = Pair.bind(kept, "a"), Whole: any = Half.bind(null, 5);
const one = new Half(1), two = new Whole(2, 3), three = Reflect.construct(Half as Function, [true]);
const a: string | undefined = one.a, b: number | undefined = one.b ?? two.b, c: string | undefined = two.a, d: number | undefined = three.b; void a; void b; void c; void d;
const itself: Kept = one, there: undefined = kept.a; void itself; void there;

// nothing stands under `prototype` there but what the program puts there, and `new` does not ask for that
const none: undefined = Half.bind(null).prototype; void none;
Half.prototype = { named: "n" }; Object.defineProperty(Whole, "prototype", { get: () => 6 });
const put: string = Half.prototype.named, got: number | undefined = Whole.prototype, not: undefined = new Half(1).named; void put; void got; void not;
(Pair as any).prototype.found = "f";
const found: string | undefined = new Half(1).found, is: boolean = one instanceof Half; void found; void is;

// what the function returns comes where it is an object, and a call gives what a call gives
let n = 0;
function Other(this: any): any { this.own = 1; return n++ === 0 ? new Kept() : 5; }
const Bound: any = Other.bind(new Kept()), first: any = new Bound(), second: any = new Bound(), called: any = Bound();
const object: object = second, mine: number | undefined = second.own, theirs: Kept = first, number: number = called; void object; void mine; void theirs; void number;

// after a spread, and with a list
const some: any[] = ["s", "t"], Some: any = Pair.bind(null, ...some), last: string | undefined = new Some(1).a, also: string | undefined = new Half(...some).b; void last; void also;

// `new.target` is the function itself
function Asked(this: any): void { const self: typeof Asked | undefined = new.target as any; void self; }
new (Asked.bind(null) as any)();

// an arrow function and a method make nothing
const arrow: any = ((): Kept => new Kept()).bind(null);
try { const never: string = new arrow(); void never; } catch { }
