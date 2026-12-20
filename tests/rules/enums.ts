// open: 20:46, 20:47, 22:100
// Members that are what they say, and the tags made of them.
enum Kind { Name, Call = 4, Last, Both = Call | 1 << 3, Less = -(Call + 1), Same = Kind.Call, "two words" = 20 }
enum Word { A = "a", B = `b` }
class P { constructor(readonly kind: number, readonly word: string) { } }
class Name extends P { n = "n"; constructor() { super(Kind.Name, Word.A); } }
class Call extends P { c = "c"; constructor() { super(Kind.Call, Word.B); } }
class Both extends P { b = "b"; constructor() { super(Kind.Both, "c"); } }
class Two extends P { t = "t"; constructor() { super(Kind["two words"], "d"); } }
enum Lent { a = Kind.Both, b = Kind.Same }                     // (of another, whose statement has run)
function tell(p: P): string {
  if (p.kind === Kind.Name) return (p as Name).n;
  if (p.kind === Kind.Same) return (p as Call).c;             // the same number as Call
  if (p.kind === 12 || p.kind === Lent.a) return (p as Both).b;
  if (p.kind === Lent.b) return (p as Call).c;
  if (p.word === Word.B) return (p as Call).c;
  if (p.kind === Kind["two words"]) return (p as Two).t;
  return "";
}
function wrong(p: P): string { return String((p as Name).n); }
function inside(p: P): string { enum Kind { Name = 4 } return p.kind === Kind.Name ? (p as Call).c : ""; }
enum Symbols { iterator = "a" } { const o: any = { a: new Call(), [Symbol.iterator]: new Name() }, y: Name = o[Symbols.iterator]; void y; }
console.log(tell(new Name()), tell(new Call()), tell(new Both()), tell(new Two()), wrong(new Call()), inside(new Call()), inside(new Name()), Kind.Less, Kind.Last);
