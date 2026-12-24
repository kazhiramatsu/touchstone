// open: 5:11, 12:1, 14:1, 17:1, 19:93, 22:14, 22:40, 24:1, 25:40
// A property that a class somewhere has a getter for may give another thing each time, and so may something from outside.
class A { kind: number = 1; text: string = "a"; }
class B { kind: number = 2; b: string = "b"; }
class S { e: A | B; constructor(e: A | B) { this.e = e; } }
let turn = 0;
class T { get e(): A | B { return turn++ % 2 ? new B() : new A(); } }
class Q { f: A | B; constructor(f: A | B) { this.f = f; } get quiet(): A | B { return this.f; } }
function f1(s: S): A | undefined { if (s.e instanceof A) return s.e; return undefined; }
function f2(q: Q): A | undefined { if (q.f instanceof A && q.quiet) return q.f; return undefined; }
// what stands there may be a T, whose getter runs twice
function g1(t: S | T): A | undefined { if (t.e instanceof A) return t.e; return undefined; }
// and what a getter gives has not been seen to be what is kept
function g2(q: Q): A | undefined { if (q.quiet instanceof A) return q.quiet; return undefined; }
// asking for the one runs code that may store the other
class R { f: A | B = new A(); get loud(): number { this.f = new B(); return 1; } }
function g3(r: R): A | undefined { if (r.f instanceof A && r.loud) return r.f as any; return undefined; }
console.log(f1(new S(new A()))?.text, f1(new S(new B()))?.text, f2(new Q(new A()))?.text, f2(new Q(new B()))?.text);
console.log((g1(new T()) as any)?.text, g1(new S(new A()))?.text, g2(new Q(new A()))?.text, g2(new Q(new B()))?.text, (g3(new R()) as any)?.text);
// nor does anybody know of something from outside whether it gives the same again
class One { kind: number = 1; one: string = "one"; }
class Said { kind: number; constructor(kind: number) { this.kind = kind; } }
const data: any = process.release, said = data.k === 2 ? new Said(data.k) : new Said(2), k = data.k, known = k === 2 ? new Said(k) : new Said(2);
function g4(n: One | Said): One | undefined { return n.kind === 1 ? n as any : undefined; }
class Seen { kind: number; constructor(kind: number) { this.kind = kind === 2 ? kind : 2; } }
function f3(n: One | Seen): One | undefined { return n.kind === 1 ? n as One : undefined; }
console.log(g4(said), g4(known), g4(new One())?.one, f3(new Seen(data.k)), f3(new One())?.one);
