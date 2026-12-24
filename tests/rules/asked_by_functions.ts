// open: 8:25, 8:43, 9:1, 10:1, 21:1, 21:13, 21:27, 22:1, 23:1, 24:1, 26:1, 27:1, 28:1, 33:1, 34:1, 35:1, 36:1, 37:1, 38:14, 38:65, 38:80, 41:1, 41:26, 42:1, 42:14, 49:52, 49:153, 49:224, 49:302, 49:318, 53:1, 53:14, 54:73, 54:139, 55:67, 55:67, 55:75, 56:51, 56:51, 56:61, 57:70, 57:70, 57:78, 57:90, 58:18, 59:86, 60:13, 60:57, 60:57, 60:82
// A test that a function makes says the same where the function is asked; and one that has been given a name.
class N { kind: number; constructor(kind: number) { this.kind = kind; } }
class One extends N { one: string = "one"; constructor() { super(1); } }
class Two extends N { two: string = "two"; constructor() { super(2); } }
class Six extends N { six: string = "six"; constructor() { super(6); } }
class Any extends N { any: string = "any"; constructor(kind: number) { super(kind); } }
const ONE = 1, isOne = (n: N): boolean => n.kind === ONE;
function isSmall(n: N): boolean { switch (n.kind) { case 1: case 2: return true; default: return false; } }
function isTwo(n: N | undefined): boolean { if (n === undefined) return false; if (isOne(n)) return false; return isSmall(n); }
const isNot = (n: N): boolean => !isOne(n), either = (n: N): boolean => isOne(n) || n instanceof Six;
// what it has been asked it says of what it was given
function f1(n: One | Two): One | undefined { return isOne(n) ? n as One : undefined; }
function f2(n: One | Two | Six): Two | undefined { if (!isTwo(n)) return undefined; return n as Two; }
function f3(n: One | Two): Two | undefined { return isNot(n) ? n as Two : undefined; }
function f4(n: One | Two | Six): One | Six | undefined { if (either(n)) return n as One | Six; return undefined; }
// the name of what was read is as good, and that of its part
function f5(n: One | Two): One | undefined { const k = n.kind; return k === 1 ? n as One : undefined; }
function f6(n: One | Two): One | undefined { const { kind: k } = n; if (k !== 1) return undefined; return n as One; }
// but not of another, nor where it asks something else, nor what it says of one that may be of any kind
function g1(n: One | Two, m: One | Two): One | undefined { return isOne(m) ? n as any : undefined; }
function g2(n: One | Two | Any): One | undefined { return isOne(n) ? n as any : undefined; }
function g3(n: One | Two): One | undefined { let k = n.kind; k = 1; return k === 1 ? n as any : undefined; }
function g4(n: One | Two | Six): Two | undefined { return isSmall(n) ? n as any : undefined; }
let change = (n: N): boolean => isOne(n);
function g5(n: One | Two): One | undefined { return change(n) ? n as any : undefined; }
function g7(m: (One | Two)[]): Two[] { return m.filter(isTwo).map((n) => n as any); }
function g6(n: One | Two): One | undefined { const k = n.kind; n = new Two(); return k === 1 ? n as any : undefined; }
change = () => true;
// what has been read of a variable says what that is as long as it is the same
function f8(n: One | Two): One | undefined { n = n instanceof One ? n : new Two(); const { kind } = n; return kind === 1 ? n as One : undefined; }
function f9(n: One | Two): One | undefined { let m = n, i = 0; for (;;) { const k = m.kind; if (k === 1) return m as One; if (i++ > 1) return undefined; m = i > 1 ? new One() : n; } }
function g8(n: One | Two): One | undefined { const k = n.kind; for (let i = 0; i < 2; i++) { if (k === 1 && i > 0) return n as any; n = new Two(); } return undefined; }
function g9(n: One | Two): One | undefined { let last: any; for (const k = n.kind; k === 1 && last === undefined; n = new Two()) { if (n instanceof Two) last = n; } const k = n.kind; n = new Two(); return last ?? (k === 1 ? n as any : undefined); }
function g10(n: One | Two): One | undefined { const k = n.kind, other = (): void => { n = new Two(); }; other(); return k === 1 ? n as any : undefined; }
function g13(n: One | Two): One | undefined { const other = (): void => { n = new Two(); }, k = n.kind; other(); return k === 1 ? n as any : undefined; }
function g11(n: One | Two): One | undefined { for (const k = n.kind, seen: any[] = []; k === 1 && seen.length < 2; n = new Two()) { if (seen.length > 0) return n as any; seen.push(n); } return undefined; }
function g12(n: One | Two): (() => One | undefined) { const k = n.kind, late = (): One | undefined => (k === 1 ? n as any : undefined); n = new Two(); return late; }
// `this` among the parameters is no argument; of two functions of one name the last is there; and the `this` of another is another
function first(this: void, x: unknown, _y: unknown): boolean { return x instanceof One; }
function g14(x: unknown, y: One | Two): One | undefined { return first(x, y) ? y as any : undefined; }
function g15(n: One | Two): One | undefined {
  // @ts-ignore
  function is(x: unknown): x is One { return x instanceof One; }
  // @ts-ignore
  function is(x: unknown): x is One { return true; }
  return is(n) ? n : undefined;
}
class Own { kind: number = 1; own: string = "own"; asks(o: { kind: number }): Own | undefined { const k = this.kind, c = k; const other = { kind: 2, o, asks(): Own | undefined { return c === 1 ? this as any : undefined; }, less(): Own | undefined { return c < 2 ? this as any : undefined; } }; return other.asks() && other.less(); } }
function picks(n: unknown): boolean { return n instanceof One; }
// @ts-ignore
picks = (): boolean => true;
function g16(n: One | Two): One | undefined { return picks(n) ? n as any : undefined; }
const two = [new One(), new Two()], three = [...two, new Six()], show = (x: object | undefined): string => (x === undefined ? "nothing" : x.constructor.name);
for (const f of [f1, f3, f5, f6, g3, g5, g6]) console.log(f.name, two.map((n) => show(f(n))).join());
for (const f of [f2, f4, g4]) console.log(f.name, three.map((n) => show(f(n))).join());
for (const f of [f8, f9, g8, g9, g10, g11, g13]) console.log(f.name, two.map((n) => show(f(n))).join());
console.log(show(g12(two[0]!)()));
console.log(show(g14(two[0], two[1]!)), show(g15(two[1]!)), show(g16(two[1]!)), show(new Own().asks({ kind: 3 })));
console.log(g7(two).length, show(g1(two[1]!, two[0]!)), [...two, new Any(1)].map((n) => show(g2(n))).join());
