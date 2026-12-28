// open: 32:74, 32:84, 32:101, 32:106, 32:134, 32:144, 33:62, 33:92, 33:123, 33:154, 33:186
// in part: 27:7, 27:25, 27:39, 27:56, 27:102, 27:174, 32:45, 32:50, 33:25
// tested: 32:50, 32:51, 32:84, 32:106, 32:144, 33:25, 33:26, 33:62, 33:92, 33:123, 33:154, 33:186; in part: 27:7, 27:25, 27:39, 27:56, 27:102, 27:174
// An enum with more members than a place holds one by one: it is asked for as the whole numbers from the first member to the last.
const enum Syn {
  A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19,
  A20, A21, A22, A23, A24, A25, A26, A27, A28, A29, A30, A31, A32, A33, A34, A35, A36, A37, A38, A39,
}
// (this one has a number between them that is none of it, and is asked for by its members)
const enum Gap {
  G0, G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12, G13, G14, G15, G16, G17, G18, G19,
  G20 = 21, G21, G22, G23, G24, G25, G26, G27, G28, G29, G30, G31, G32, G33, G34, G35, G36, G37, G38, G39,
}
const words = new Map<string, Syn>([["a1", Syn.A1], ["a2", Syn.A2], ["a3", Syn.A3], ["a4", Syn.A4], ["a5", Syn.A5], ["a6", Syn.A6], ["a7", Syn.A7], ["a8", Syn.A8], ["a9", Syn.A9], ["b0", Syn.A10], ["b1", Syn.A11], ["b2", Syn.A12], ["b3", Syn.A13], ["b4", Syn.A14], ["b5", Syn.A15], ["b6", Syn.A16], ["b7", Syn.A17], ["b8", Syn.A18], ["b9", Syn.A19], ["c0", Syn.A20], ["c1", Syn.A21], ["c2", Syn.A22], ["c3", Syn.A23], ["c4", Syn.A24], ["c5", Syn.A25], ["c6", Syn.A26], ["c7", Syn.A27], ["c8", Syn.A28], ["c9", Syn.A29], ["d0", Syn.A30], ["d1", Syn.A31], ["d2", Syn.A32], ["d3", Syn.A33], ["d4", Syn.A34], ["d5", Syn.A35], ["d6", Syn.A36], ["d7", Syn.A37], ["d8", Syn.A38], ["d9", Syn.A39]]);
const text = (n: any): any => JSON.parse(JSON.stringify({ n })).n;
const tries = (f: () => unknown): unknown => { try { return f(); } catch (e) { return e instanceof TypeError ? "no" : "?"; } };
// What an operator makes of more than a few of them is one between them; and what leaves them as they are changes nothing of that.
const find = (word: string): Syn => (words.get(word) ?? Syn.A0) | 0;
const k = find("b" + text(3)), s1: Syn = k | 0, s2: Syn = 0 | k, s3: Syn = k ^ 0, s4: Syn = k & -1, s5: Syn = -1 & k, s6: Syn = 0 ^ k;
const inner = (k: Syn): Syn => (k >= Syn.A5 && k <= Syn.A20 ? k : Syn.A0), i1 = inner(k), above: Syn = k > Syn.A30 ? k : Syn.A30;
// (a number of which nobody has said more than that it is one of them)
const p = Number(text("7")); if ((p | 0) === p && p >= Syn.A0 && p <= Syn.A39) { const p1: Syn = p | 0, p2: Syn = p & -1; console.log(p1, p2); }
// (nine tests let different ones through to where another is: what they have in common is that they are of the enum)
let z: Syn = Syn.A1; const y = Number(text("7")) | 0; if (y >= 2 && y <= 10) z = y; if (y >= 3 && y <= 11) z = y; if (y >= 4 && y <= 12) z = y; if (y >= 5 && y <= 13) z = y; if (y >= 6 && y <= 14) z = y; if (y >= 7 && y <= 15) z = y;
if (y >= 8 && y <= 16) z = y; if (y >= 9 && y <= 17) z = y; if (y >= 10 && y <= 18) z = y; if (y >= 11 && y <= 19) z = y; const z1: Syn = z; console.log(z1);
// (these may be others)
const o1: Syn = k | 64, o2: Syn = ~k, o3: Syn = k + 1, o4: Syn = 64 ^ k, part = Number(text("1.5")), o5: Syn = part >= 0 && part <= 39 ? part : Syn.A0, twenty: number = 20, o6: Gap = twenty;
// (flags, of which none is known to be there: what is said of them is that they are whole, and have no other bits)
const enum Fl { F0 = 1 << 0, F1 = 1 << 1, F2 = 1 << 2, F3 = 1 << 3, F4 = 1 << 4, F5 = 1 << 5, F6 = 1 << 6, F7 = 1 << 7, F8 = 1 << 8, F9 = 1 << 9, F10 = 1 << 10, F11 = 1 << 11 }
const marks = new Map<string, Fl>([["a", Fl.F0], ["b", Fl.F1], ["c", Fl.F2], ["d", Fl.F3], ["e", Fl.F4], ["f", Fl.F5], ["g", Fl.F6], ["h", Fl.F7], ["i", Fl.F8], ["j", Fl.F9], ["k", Fl.F10], ["l", Fl.F11]]), f1: Fl = (marks.get("" + text("c")) ?? Fl.F0) | 0, f2: Fl = f1 | (marks.get("" + text("d")) ?? Fl.F0);
// What comes from outside is tested by its first and its last member, or by each.
const kinds = new Uint16Array([3, 39, 40]), t1 = (kinds[1]! | 0) as Syn, t2: Syn = text(39) as Syn, t3 = text(0) as Syn | undefined, g1: Gap = text(21) as Gap;
const no = [tries(() => (kinds[2]! | 0) as Syn), tries(() => text(-1) as Syn), tries(() => text(1.5) as Syn), tries(() => text("3") as Syn), tries(() => text(null) as Syn), tries(() => text(20) as Gap)];
console.log(k, s1, s2, s3, s4, s5, s6, i1, above, o1, o2, o3, o4, o5, o6, f1, f2, t1, t2, t3, g1, no.join());
// What is asked of a variable is known of the property that it has been read from.
const ofPart = (a: { s: number }): Syn => { const { s } = a; if ((s | 0) === s && s >= Syn.A0 && s <= Syn.A39) { const s1: Syn = s; return s1; } return Syn.A0; };
console.log(ofPart({ s: Number(text("5")) }), ofPart({ s: Number(text("0.5")) }));
// (the first of them is known for the number that it is, and lies below what is known of the others)
let w: Syn = Syn.A1; const v = Number(text("7")) & 31;
if (v >= 2 && v <= 10) w = v; if (v >= 3 && v <= 11) w = v; if (v >= 4 && v <= 12) w = v; if (v >= 5 && v <= 13) w = v; if (v >= 6 && v <= 14) w = v; if (v >= 7 && v <= 15) w = v; if (v >= 8 && v <= 16) w = v; if (v >= 9 && v <= 17) w = v; if (v >= 10 && v <= 18) w = v; if (v >= 11 && v <= 19) w = v; const w1: Syn = w; console.log(w1);
