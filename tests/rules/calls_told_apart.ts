// open: 16:7, 16:27, 16:49, 16:71, 33:46, 35:7, 41:45, 42:13
// Every call of a function has places of its own: what one call is given, makes and gives back is not what another does.
// Nothing here is wrong but where it says so: there a value does come from another call.
class A { a: string = "a"; me(): this { return this; } }
class B { b: string = "b"; me(): this { return this; } }
class Below extends A { below: number = 1; }
const a: any = new A(), b: any = new B(), below: any = new Below();
function same(x: any): any { return x; }
// by the object before the dot
const me: A = a.me(), other: B = b.me(), mine: Below = below.me(); void [me, other, mine];
class Root { self: any = this; me: any; init(): void { this.me = this; } }
class Left extends Root { }
class Right extends Root { }
const l: any = new Left(), r: any = new Right();
for (const each of [l, r]) each.init();                  // (one call)
const left1: Left = l.me, right1: Right = r.me, left2: Left = l.self, right2: Right = r.self; void [left1, right1, left2, right2];
// by the call, also through another function and in a method
const first: A = same(a), second: B = same(b); void [first, second];
function through(x: any): any { return same(x); }
const third: A = through(a), fourth: B = through(b); void [third, fourth];
class Box { v: any; constructor(v: any) { this.v = v; } get(): any { return same(this.v); } with(f: any): any { return f(this.v); } }
const fifth: A = new Box(a).get(), sixth: B = new Box(b).get(); void [fifth, sixth];
const seventh: A = new Box(a).with((x: any): any => same(x)), eighth: B = new Box(b).with((x: any): any => same(x)); void [seventh, eighth];
// one object, many calls
const tools: any = { pass(x: any): any { return x; }, made(x: any): any { return { x }; } };
const ninth: A = tools.pass(a), tenth: B = tools.pass(b); void [ninth, tenth];
const left: A = tools.made(a).x, right: B = tools.made(b).x; void [left, right];
// what a call makes is its own: objects, arrays, functions and their variables, instances of a class inside
function keeps(x: any): any { let kept: any = x; return { get: (): any => kept, set: (y: any): void => { kept = y; }, list: [x], of: class_(x) }; }
function class_(x: any): any { class Inner { v: any = x; } return new Inner(); }
const ka: any = keeps(a), kb: any = keeps(b);
ka.set(new A()); kb.set(new B());
const got: A = ka.get(), held: B = kb.get(), listed: A = ka.list[0]; void [got, held, listed];
// (but for a class: which call has evaluated it is not told apart, so this is open though nothing is wrong)
const inside: B = kb.of.v; void inside;
// a function that calls itself: the calls inside of it are one
function deep(x: any, n: number): any { return n > 0 ? deep(x, n - 1) : x; }
const far: A = deep(a, 3), near: B = deep(b, 3); void [far, near];
// a variable from outside of the function is one for all its calls
let last: any; function store(x: any): any { last = x; return x; }
const stored: A = store(a); store(b); const wrong: A = last; void [stored, wrong];      // wrong
console.log([me, first, third, fifth, seventh, ninth, left, got, listed, far, stored].every((x: any): boolean => x instanceof A), wrong instanceof A);
