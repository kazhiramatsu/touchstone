// open:
// in part: 22:7, 22:28, 22:46, 22:68, 22:80, 22:103, 26:7, 26:26, 26:55
// What is put together of flags is one of their enum as well: it has no bit that no member has, or all of these. And of two numbers that are
// known an operator that goes bit by bit makes one that is known.
enum F { None = 0, A = 1 << 0, B = 1 << 1, C = 1 << 2, Kinds = A | B }
const enum K { X, Y, Z }
enum T { False = 0, Unknown = 1, Maybe = 3, True = -1 }
enum Top { None = 0, Last = 1 << 31, One = 1 }
const any = (n: any): any => n;
class Node { flags: F = F.None; more: F = F.C; }
const n = new Node();
n.flags |= F.A; n.flags |= F.C; n.flags &= ~F.B; n.more = n.flags | F.Kinds;
const f1: F = n.flags, f2: F = n.more, f3: F = n.flags & F.Kinds, f4: F = n.flags ^ F.B, f5: F = any(1) & F.Kinds;
const m = new Map<string, K>([["a", K.X], ["b", K.Y], ["c", K.Z]]);
const k1: K = (m.get("b") ?? K.Z) | 0;
let r: T = T.True; for (const t of [T.Unknown, T.Maybe, T.True, T.False]) r &= t; const r1: T = r;
const t1: Top = Top.Last | Top.One;
const enum Wide { None = 0, A = 1 << 0, B = 1 << 1, All = (1 << 4) - 1, NotB = ~B, Ten = 10, Own = 65 }
const w1: Wide = Wide.All & ~Wide.A, w2: Wide = Wide.NotB, w3: Wide = Wide.NotB & ~Wide.A, w4: Wide = ~(n.flags & 1) ^ Wide.B, w5: Wide = Wide.Own, but: F = n.flags & ~F.A, not: F = ~F.A;
// (these are no flags put together: a bit that no member has, a number with a part, one that nobody knows, a bit with those that no flags have but
//  not with all of them; and of a member that is written out another bit)
const g1: F = n.flags | 8, g2: F = any(0.5), g3: F = any("7") | 0, g4: F = ~8, g5: F = Math.random(), g6: Wide = Wide.Own | Wide.A | Wide.B;
// (nor are these flags: they only count; one has a bit that is no member; one is no whole number)
enum Odd { One = 1 << 0, Six = 6 }
enum Half { One = 1 << 0, Half = 0.5 }
const h1: K = K.Y | K.Z, h2: Odd = Odd.One | Odd.Six, h3: Half = Half.One & 2;
export { f1, f2, f3, f4, f5, k1, r1, t1, w1, w2, w3, w4, w5, but, not, g1, g2, g3, g4, g5, g6, h1, h2, h3 };
