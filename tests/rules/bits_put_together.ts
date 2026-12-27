// open: 16:1, 16:146, 17:13, 21:1, 22:13, 28:1, 29:1, 30:1, 32:13, 32:38, 36:1, 36:13, 36:51, 37:1, 38:13, 41:49, 48:105, 48:106, 51:144, 51:145, 53:1, 54:28
// What `|=`, `&=`, `^=` and `~` make of a number is known bit by bit, and what one object has does not become another's.
enum F { None = 0, A = 1, B = 2, C = 4, Seen = 8, Done = 16, Kinds = A | B | C }
class T { flags: F; constructor(flags: F) { this.flags = flags; } }
class TA extends T { a: string = "a"; constructor() { super(F.A); } } class TB extends T { b: string = "b"; constructor() { super(F.B); } } class TC extends T { c: string = "c"; constructor() { super(F.C); } }
const outside: any = JSON.parse('{"n": 5, "half": 2.5, "text": "3", "big": null}'.trim()), all: T[] = [new TA(), new TB(), new TC()];
// whatever is marked here, it does not become of another kind
function mark(t: T): void { t.flags |= F.Seen; t.flags &= ~F.Done; t.flags ^= F.Done; }
for (const t of all) mark(t);
function isA(t: T): TA | undefined { return (t.flags & F.A) !== 0 ? (t as TA) : undefined; }
function isB(t: T): TB | undefined { if (t.flags & F.B) return t as TB; return undefined; }
for (const t of all) console.log(t.flags, isA(t)?.a, isB(t)?.b, (t.flags & F.Kinds) === F.C ? (t as TC).c : "");
// (behind `else if` both tests have come out false)
function others(t: T): TC | undefined { if (t.flags & F.A) return undefined; else if (t.flags & F.B) { console.log("b"); return undefined; } return t as TC; }
for (const t of all) console.log(others(t)?.c);
function changed(t: T): TC | undefined { if (t.flags & F.A) return undefined; else if (t.flags & F.B) return undefined; else t = all[0]!; return t as TC; }
console.log(changed(new TC())?.constructor.name);
// what comes from a number that nobody knows may be any kind, unless those bits are taken out of it
class U extends T { u: string = "u"; } class V extends T { v: string = "v"; }
const u = new U(F.None), v = new V(F.None); u.flags |= outside.n; v.flags |= outside.n & ~F.Kinds;
function g1(t: T): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
console.log(g1(u)?.constructor.name, g1(v), g1(new TA())?.a);
function f1(t: V | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
console.log(f1(v), f1(new TA())?.a);
// the two sides may stand the other way round, a half is cut off, a text is made a number, and nothing is 0
class W extends T { w: string = "w"; } class X extends T { x: string = "x"; } class Y extends T { y: string = "y"; } class Z extends T { z: string = "z"; }
const w = new W(F.Seen | outside.half), x = new X(F.Seen | outside.text), y = new Y(F.Seen | outside.big), z = new Z(~F.A & 7);
function g2(t: W | TB): TB | undefined { return t.flags & F.B ? (t as any) : undefined; }
function g3(t: X | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
function g4(t: Y | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
function f2(t: Z | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
console.log(g2(w)?.constructor.name, g3(x)?.constructor.name, g4(y), f2(z), z.flags, f2(new TA())?.a);
// two names of one object, an object that has another's flags, and one that is stored into in between
class One extends T { one: string = "one"; } class Two extends T { two: string = "two"; }
const one = new One(F.None), two = new Two(F.None), same: T = two; same.flags |= F.A; one.flags |= two.flags & F.Seen;
function g5(t: Two | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
function f3(t: One | TA): TA | undefined { return t.flags & F.A ? (t as any) : undefined; }
console.log(g5(two)?.constructor.name, f3(one), f3(new TA())?.a);
const late = new One(F.None), change = (): F => { late.flags = F.A; return F.Seen; };
late.flags |= change(); console.log(late.flags);
late.flags = change() | late.flags; console.log(f3(late)?.constructor.name);
// what a test has said of it is gone
const again = new One(F.None); if (again.flags === F.None) { again.flags |= F.B; console.log(again.flags); if (again.flags & F.B) { again.flags ^= F.B; console.log(again.flags, again.flags & F.B ? g5(again as any) : undefined); } }
// with a getter of the name, of an element and of what is no object it is a read and a store
class G { kept: F = F.B; get flags(): F { return this.kept; } set flags(f: F) { this.kept = f ^ F.A; } g: string = "g"; }
class H { count: number = 0; h: string = "h"; }
const g = new G(), many: number[] = [1, 2]; (g as any).flags |= F.C; many[0] |= 4; many[1]! &= outside.n; console.log(g.kept, many.join());
const nobody: any = many.length > 5 ? g : undefined; try { nobody.flags |= 1; } catch (e) { console.log((e as Error).name); }
const h = new H(); h.count |= 3; h.count ^= -1; console.log(h.count, ~h.count, ~~outside.half, -1 & 0xff, (1 << 31) | 1, 5 ^ outside.n);
// a bigint keeps its kind, and goes with no number
let big: any = 6n; big |= 1n; big &= ~2n; console.log(typeof big, String(big)); try { console.log(big | (1 as any)); } catch (e) { console.log((e as Error).name); }
// what a test has said that one number does not have, another may have of which only some bits are known
function notBoth(k: boolean): TA | undefined { const p = outside.n | 0, q = outside.n | 2; if ((p & 3) === 3) return undefined; const r = k ? p : q; return (r & 3) === 3 ? (new TB() as any) : undefined; }
console.log(notBoth(true), notBoth(false)?.constructor.name);
// in part: 4:11, 4:33, 20:45, 20:67
