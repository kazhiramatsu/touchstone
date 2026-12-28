// open: 9:7, 9:18, 9:35, 9:58, 9:87, 9:105, 10:7, 10:15, 10:55, 10:63, 12:25, 12:55, 12:82, 12:111, 12:143, 12:188, 13:34, 13:41, 18:14, 18:38, 19:32, 19:59, 20:7, 20:26, 24:7, 24:30, 24:95, 24:110
// in part: 9:132, 9:143, 10:29, 10:37, 15:35, 22:49, 22:60
// tested: 9:18, 9:58, 9:105, 9:143, 10:15, 10:37, 10:63, 12:25, 12:55, 12:82, 12:111, 12:143, 12:188, 13:41, 19:32, 19:59, 24:30; open: 24:95, 24:110; in part: 15:35, 22:49, 22:60
// A cast to an enum is a test under --tested-casts, as one to a class is: it lets through the members, and what is put together of flags.
const enum Kind { None, Name, Call = 7, Less = -2 }
enum F { None = 0, A = 1 << 0, B = 1 << 1, C = 1 << 2 }
const text = (n: any): any => JSON.parse(JSON.stringify({ n })).n;
const tries = (f: () => unknown): unknown => { try { return f(); } catch (e) { return e instanceof TypeError ? "no" : "?"; } };
const k1: Kind = text(7) as Kind, k2: Kind | undefined = text(1) as Kind | undefined, k3: Kind | null = text(null) as Kind | null, k4: Kind = Number("-2") as Kind;
const f1: F = text(5) as F, f2: F = Number("0") as F, f3: F = text(-6) as F;
// (what is none throws)
const no = [tries(() => text(3) as Kind), tries(() => text(8) as F), tries(() => text(0.5) as F), tries(() => text("1") as Kind), tries(() => text(null) as Kind | undefined), tries(() => text(-16) as F)];
const none = tries(() => { const f: F = text(2.5 - 2) as F; return f; });
// (what has no other bits and is no whole number is none either)
const part = Number(text("1.5")), over: F = (part & ~7) === 0 ? part : F.None;
// (nothing has to be tested where nothing else comes, and what is put together of flags is one)
const g1: F = (F.A | F.B) as F, h1: Kind = Kind.Call as Kind;
class Opts { kind: Kind = Kind.None; flags: F = F.None; }
const o = new Opts(); o.kind = text(1) as Kind; o.flags = text(3) as F; o.flags |= F.C;
const h2: Kind = o.kind, g2: F = o.flags;
// (one that has a member which is worked out is no test: nobody has said which numbers those are)
enum Late { One = 1, Two = "two".length } const w1: Late = Number("3") as Late;
// (undefined and null come through where the type has them)
const k5: Kind | undefined = text(undefined) as Kind | undefined, a5: any = k5, a3: any = k3, b5: Kind = a5, b3: Kind = a3;
// (what `(x | 0) === x` says is of that x, and of no other bits)
const apart = (x: number, y: number): number => { if ((y | 0) === x) return 0; return x; }, even = (x: number): number => ((x | 1) === x ? 0 : x);
console.log(k1, k2, k3, k4, f1, f2, f3, no.join(), none, over, g1, h1, h2, g2, w1, k5, b5, b3, apart(2, 3), even(2));
