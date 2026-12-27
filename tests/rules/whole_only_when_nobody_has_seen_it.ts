// open: 7:14, 8:13, 10:13, 11:14, 11:42, 14:28, 15:29, 17:15, 23:17, 23:23, 24:17, 24:23, 26:7, 26:30, 26:52, 26:73, 26:95, 26:117, 26:142, 27:32, 27:57
// What a constructor makes has a field from the beginning only where nobody has seen the thing without it: eight ways to have seen it.
class A { n = 1; }
const seen: unknown[] = [], c = (k: number): boolean => k > 0;
const leak = (o: any): number => { try { seen.push(o.a.n); } catch { seen.push("-"); } return 1; };
// (both branches keep it, and what they keep is handed out)
class Both { a: A; me: Both; constructor(k: number) { if (c(k)) this.me = this; else this.me = this; leak(this.me); this.a = new A(); } }
class One { a: A; me: One | null; constructor(k: number) { if (c(k)) this.me = this; else this.me = null; leak(this.me ?? { a: new A() }); this.a = new A(); } }
// (what `&&=` gives is what was there, and that was nothing)
class And { a!: A; constructor() { this.a &&= new A(); } }
class Then { a: A; constructor() { const v: A = (this.a &&= new A()); seen.push(v); this.a = new A(); } }
// (of a method that is written twice the nearer one runs)
class Above { init(): void {} }
class Near extends Above { a: A; constructor() { super(); this.init(); this.a = new A(); } init(): void { leak(this); } }
class Nearer extends Near { a2: A; constructor() { super(); this.a2 = new A(); } init(): void {} }
// (what takes a parameter apart runs before anything is there)
class Apart { a: A; constructor({ v = leak(this) }: { v?: number }) { this.a = new A(); seen.push(v); } }
// (what gets it keeps it, hands it on to the class above, or hands out what it keeps)
class Keeps { constructor(public h: object) {} }
class Hands extends Keeps { constructor(h: object) { super([leak(h)]); } }
class Shows { constructor(public h: object) { leak(this.h); } }
class ByKeeps { a: A; k: Keeps; constructor() { this.k = new Keeps(this); this.a = new A(); } }
class ByHands { a: A; k: Keeps; constructor() { this.k = new Hands(this); this.a = new A(); } }
class ByShows { a: A; k: Shows; constructor() { this.k = new Shows(this); this.a = new A(); } }

const a1: A = new Both(1).a, a2: A = new One(1).a, a3: A = new And().a, a4: A = new Then().a, a5: A = new Near().a, a6: A = new Nearer().a2, a7: A = new Apart({}).a;
const a8: A = new ByKeeps().a, a9: A = new ByHands().a, a10: A = new ByShows().a;
console.log(a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, seen.join());
