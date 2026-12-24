// open: 12:15, 13:29, 14:28, 15:1, 16:37, 16:90, 19:14, 19:95, 19:158, 21:1, 23:15, 25:1, 25:13, 25:68, 26:26, 26:81, 26:81, 28:40, 29:32, 29:88, 29:88, 31:15, 32:69, 34:1, 39:1, 40:56, 42:14, 45:1, 47:13, 51:1, 52:13, 53:7, 53:47
// What the constructors store before anybody can look at the object is never undefined there.
class N { kind: number; constructor(kind: number) { this.kind = kind; } }
class One extends N { one: string = "one"; constructor() { super(1); } }
class Two extends N { two: string = "two"; constructor() { super(2); } }
// who is none of the others is the last, since each has a kind
function f1(n: One | Two): Two | undefined { if (n.kind === 1) return undefined; return n as Two; }
function f2(n: One | Two): Two | undefined { return n.kind !== 1 ? n as Two : undefined; }
console.log(f1(new Two())?.two, f1(new One()), f2(new Two())?.two, f2(new One()));
// one that is looked at before has none yet
let early: any[] = [];
class Shown { kind: number; constructor(kind: number) { early.push(this); look(this); this.kind = kind; } }
class Three extends Shown { three: string = "three"; constructor() { super(3); } }
class Four extends Shown { four: string = "four"; constructor() { super(4); } }
function g1(n: Three | Four): Four | undefined { return n.kind !== 3 ? n as any : undefined; }
function look(n: any): void { const x = g1(n); console.log(x === undefined ? "nothing" : x.constructor.name); }
new Three(); new Four();
// nor has one whose constructor asks a method first, or hands `this` to a function that it makes
class Asks { kind: number; constructor() { this.name(); this.kind = 5; } name(): void { const x = g2(this as any); console.log(x === undefined ? "nothing" : x.constructor.name); } }
class Six { kind: number = 6; six: string = "six"; }
function g2(n: Asks | Six): Six | undefined { return n.kind !== 5 ? n as any : undefined; }
new Asks();
class Holds { kind: number; constructor(f: (g: () => any) => void) { f(() => this); this.kind = 7; } }
class Eight { kind: number = 8; eight: string = "eight"; }
function g3(n: Holds | Called | Eight): Eight | undefined { return n.kind !== 7 ? n as any : undefined; }
new Holds((g) => { const x = g3(g()); console.log(x === undefined ? "nothing" : x.constructor.name); });
// also where that is called in parentheses
class Called { f: (this: any) => void; kind: number; constructor(f: (this: any) => void) { this.f = f; (this.f)(); this.kind = 7; } }
new Called(function () { const x = g3(this); console.log(x === undefined ? "nothing" : x.constructor.name); });
// a parameter that is a property is there, and undefined, while the fields get their values, whatever the class above had there
class Above { x: number = 1; }
class With extends Above { seen: any = g6(this as any); constructor(public x: number) { super(); } }
class Eleven { x: number = 11; eleven: string = "eleven"; }
function g6(n: With | Eleven): Eleven | undefined { return n.x !== 1 ? n as any : undefined; }
console.log(new With(1).seen?.constructor.name, g6(new Eleven())?.eleven);
// nor one from which it is taken again: by that name nothing is sure to be there
class Nine { mark?: number = 9; }
class Ten { mark: number = 10; ten: string = "ten"; }
function g4(n: Nine | Ten): Ten | undefined { return n.mark !== 9 ? n as any : undefined; }
const nine = new Nine(); delete nine.mark; console.log(g4(nine)?.constructor.name, g4(new Ten())?.ten);
// a class above may store what the one below declares anew
class Base { kind: number; constructor() { this.kind = 10; } }
class Below extends Base { declare kind: number; below: string = "below"; }
class Anew extends Base { kind: any; anew: string = "anew"; }
function g5(n: Below | Anew | Six): Six | undefined { return n.kind !== 10 ? n as any : undefined; }
function f3(n: Below | Six): Six | undefined { return n.kind !== 10 ? n as Six : undefined; }
console.log(g5(new Anew())?.constructor.name, g5(new Below()), f3(new Below()), f3(new Six())?.six, early.length);
// of a field that a class only speaks of nothing is there, whatever value stands behind it
abstract class Half { abstract kind: any = 10; abstract e: any = new Six(); }
class Whole extends Half { whole: string = "whole"; }
function g7(n: Whole | Six): Six | undefined { return n.kind !== 10 ? n as any : undefined; }
console.log(g7(new Whole())?.constructor.name, g7(new Six())?.six, Object.keys(new Whole()).join());
const none: Four = new Whole().e; console.log(none?.four);
