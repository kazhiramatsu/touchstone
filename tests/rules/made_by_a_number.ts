// open: 4:14, 4:38, 6:1, 7:7, 7:12, 7:37, 7:42, 7:67, 7:72, 7:97, 7:102, 8:13, 8:22, 8:31, 8:40, 9:7, 9:42, 9:90, 9:99, 13:7, 13:52, 17:7, 17:37, 17:93, 17:102, 19:1, 20:7, 20:43, 20:66, 20:71, 20:109, 20:118, 20:127, 22:7, 22:58, 23:17, 24:7, 24:56, 25:1, 25:16, 26:7, 26:55, 31:7, 31:48, 34:37, 34:42, 34:88, 35:7, 35:54
// A function that chooses by what it is given which class it makes gives each call only what that can be.
enum Kind { Leaf, Pair, List, Other = 8 }
class Tree { kind: Kind; constructor(kind: Kind) { this.kind = kind; } }
class Leaf extends Tree { leaf: string = "leaf"; } class Pair extends Tree { left: string = "left"; } class List extends Tree { list: string = "list"; }
function make(kind: Kind): Tree { switch (kind) { case Kind.Leaf: return new Leaf(kind); case Kind.Pair: return new Pair(kind); default: return new List(kind); } }
const a1 = make(Kind.Leaf) as Leaf, a2 = make(Kind.Pair) as Pair, a3 = make(Kind.List) as List, a4 = make(Kind.Other) as List;
console.log(a1.leaf, a2.left, a3.list, a4.list);
const b1: Pair = make(Kind.Leaf) as any, b2: Leaf = make(Kind.Other) as any; console.log(b1.kind, b2.kind);
// by a text, by bits, in an expression, and through another function
function named(name: string): Tree { if (name === "leaf") return new Leaf(0); else if (name === "pair") { const p = new Pair(1); return p; } return name === "list" ? new List(2) : new Tree(8); }
const c1 = named("leaf") as Leaf, c2 = named("pair") as Pair, c3 = named("list") as List; console.log(c1.leaf, c2.left, c3.list);
const c4: List = named("pair") as any; console.log(c4.kind);
function flagged(flags: number): Tree { const own = flags & ~16; if ((own & 1) !== 0) return new Leaf(own); if (own & 2) return new Pair(own); return new List(own); }
const through = (flags: number): Tree => flagged(flags);
const d1 = flagged(1 | 16) as Leaf, d2 = through(2) as Pair, d3 = flagged(4) as List; console.log(d1.leaf, d2.left, d3.list);
const d4: Leaf = through(2) as any, d5: Leaf = flagged(JSON.parse("2")) as any; console.log(d4.kind, d5.kind);
// what falls into the next clause comes from both, and what is assigned in between is another thing
function falls(kind: Kind): Tree { let t: Tree = new Tree(8); switch (kind) { case Kind.Leaf: t = new Leaf(0); case Kind.Pair: if (t.kind === 8) t = new Pair(1); return t; default: return new List(2); } }
const e1: Pair = falls(Kind.Leaf) as any, e2 = falls(Kind.Pair), e3 = falls(Kind.List) as List; console.log(e1.kind, e2.kind, e3.list);
function assigned(kind: Kind): Tree { if (kind === Kind.Leaf) { kind = Kind.Pair; if (kind === Kind.Pair) return new Pair(kind); return new Leaf(kind); } return new List(kind); }
const f1: Leaf = assigned(Kind.Leaf) as any; console.log(f1.kind);
function closed(kind: Kind): Tree { const next = (): void => { kind++; }; if (kind === Kind.Leaf) { next(); if (kind === (Kind.Pair as Kind)) return new Pair(kind); return new Leaf(kind); } return new List(kind); }
const f2: Leaf = closed(Kind.Leaf) as any; console.log(f2.kind);
function loops(kind: Kind): Tree { for (;;) { if (kind === Kind.List) return new List(kind); kind++; } }
const f3: Leaf = loops(Kind.Leaf) as any; console.log(f3.kind);
// the constructor too is called only there, and one that is handed nothing is handed undefined
let made = 0; class Counted extends Tree { counted: string = "counted"; constructor(kind: Kind) { super(kind); made++; } }
function counted(kind?: Kind): Tree { if (kind === undefined) return new Counted(8); if (kind >= Kind.List) return new List(kind); return new Leaf(kind); }
const g1 = counted() as Counted, g2 = counted(Kind.List) as List, g3 = counted(Kind.Leaf) as Leaf; console.log(g1.counted, g2.list, g3.leaf, made);
const g4: Leaf = counted() as any; console.log(g4.kind);
// what calls itself with another
function down(kind: Kind): Tree { return kind === Kind.List ? down(Kind.Pair) : kind === Kind.Pair ? new Pair(kind) : new Leaf(kind); }
const h1 = down(Kind.List) as Pair, h2 = down(Kind.Leaf) as Leaf; console.log(h1.left, h2.leaf);
const h3: Leaf = down(Kind.List) as any; console.log(h3.kind);
