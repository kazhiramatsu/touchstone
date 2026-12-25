// open: 4:11, 4:35, 22:52, 27:51, 27:51, 27:59, 29:13, 29:13, 29:62, 33:13, 33:13, 33:81, 35:1, 36:13, 36:13, 36:21, 39:1, 40:13, 40:13, 40:63, 42:1, 44:13, 44:13, 47:1, 50:1
// What a number is asked says which values it may be behind that, and what it equals it is.
enum Kind { A, B, C, D, Last = 9, N1, N2, N3 }
class N { kind: Kind; constructor(kind: Kind) { this.kind = kind; } }
/** Any of those up to the last of the tokens. */
class Token extends N { constructor(kind: Kind) { super(kind <= Kind.Last ? kind : Kind.A); } }
class First extends N { one: string = "one"; constructor() { super(Kind.N1); } }
class Second extends N { two: string = "two"; constructor() { super(Kind.N2); } }
class Either extends N { either: string = "either"; constructor(kind: Kind) { super(kind); } }
/** Bits. */
class Flagged extends N { flags: number; constructor(flags: number) { super(Kind.N3); this.flags = (flags & 4) === 0 ? flags : 0; } }
class Four extends N { flags: number = 4; four: string = "four"; constructor() { super(Kind.N3); } }
const kinds = ["1", "2", "10", "11", "12", "9", "2.5", "100"].map((k) => Number(k));
function make(kind: Kind): N {
  switch (kind) {
    case Kind.N1: return new First();
    case Kind.N2: case Kind.N3: return new Either(kind);
  }
  if (kind > Kind.Last) return new Second();
  return new Token(kind);
}
const all: N[] = kinds.map((k) => make(k)), show = (x: object | undefined): string => (x === undefined ? "nothing" : x.constructor.name);
// no token has the kind of another node
function f1(n: N): First | undefined { return n.kind === Kind.N1 ? n as First : undefined; }
function f2(n: N): Either | undefined { const { kind } = n; return kind === Kind.N3 ? n as Either : undefined; }
function f3(n: N): Either | Second | undefined { return n.kind === Kind.N2 ? n as Either | Second : undefined; }
for (const f of [f1, f2, f3]) console.log(f.name, all.map((n) => show(f(n))).join());
function f4(n: Flagged | Four): Four | undefined { return (n.flags & 4) !== 0 ? n as Four : undefined; }
console.log([new Flagged(3), new Flagged(7), new Four()].map((n) => show(f4(n))).join());
// what equals the kind is that, also where it is read again
class Two extends N { constructor(n: N) { super(Kind.B); if (n.kind === Kind.C || n.kind === Kind.D) this.kind = n.kind; } }
function f5(n: Two | First): First | undefined { return n.kind === Kind.N1 ? n as First : undefined; }
console.log([new Two(new Token(Kind.C)), new Two(new First()), new First()].map((n) => show(f5(n))).join());
// a Second has it too
function g1(n: N): Either | undefined { return n.kind === Kind.N2 ? n as any : undefined; }
console.log(all.map((n) => show(g1(n))).join());
// what is no whole number, no number, or undefined comes out of a comparison as it does
class Odd extends N { constructor(kind: any) { super(kind <= 9 ? kind : Kind.N1); } }
function g2(n: Odd | First): First | undefined { return n.kind === Kind.N1 ? n as any : undefined; }
console.log([5, 10, NaN, "3", undefined, null, 9.5, true].map((k) => show(g2(new Odd(k)))).join());
class Not extends N { constructor(kind: any) { super(Kind.A); if (!(kind < 10)) this.kind = kind; } }
function g3(n: Not | First): First | undefined { return n.kind === Kind.N1 ? n as any : undefined; }
function f6(n: Not | Token): Token | undefined { return n.kind === Kind.B ? n as Token : undefined; }
console.log([5, 10, NaN, "3", undefined, null].map((k) => `${show(g3(new Not(k)))} ${show(f6(new Not(k)))}`).join());
// `==` finds a text equal to it
class Text extends N { constructor() { super("10" as any); } }
function g5(n: Text | First): First | undefined { return n.kind == Kind.N1 ? n as any : undefined; }
console.log(show(g5(new Text())), show(g5(new First())));
// it may have become another since
function g4(n: First | Second, kind: number): First | undefined { if (kind !== Kind.A) return undefined; kind = Kind.N1; n.kind = kind; return n.kind === Kind.N1 ? n as any : undefined; }
console.log(show(g4(new Second(), 0)));
// 0 and -0 are one number to the comparison, and NaN is none
class Zero extends N { zero: string = "zero"; constructor(k: number) { super(k === 0 ? k : Kind.B); } }
function f7(n: Zero | First): Zero | undefined { return n.kind === Kind.A ? n as Zero : undefined; }
console.log([0, -0, NaN, 1].map((k) => `${show(f7(new Zero(k)))} ${Object.is(new Zero(k).kind, -0)}`).join());
// in part: 6:37, 14:15, 25:49
