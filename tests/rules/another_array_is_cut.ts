// open: 
// What a call does to one array says nothing of another: a bound asked before it holds behind it, unless one of those it takes from,
// puts into or cuts may be the array.
class A { t = "a"; }
const out: any[] = [], log: string[] = [], last: string[] = [];
function tell(s: string): boolean { log.push(s); log.length = 0; last.push(s); last.pop(); return true; }
function copied(list: readonly A[]): readonly A[] { let r: A[] | undefined; for (let i = 0; i < list.length; i++) { if (!tell(list[i]!.t)) continue; if (r === undefined) r = list.slice(); r[i] = new A(); } return r ?? list; }
for (const x of copied([new A(), new A(), new A()])) { const q: A = x; out.push(q); }
class Holds { own: A[] = [new A(), new A(), new A()]; all: string[] = ["a"]; note(): void { this.all.push("b"); this.all.length = 0; } each(): void { for (let i = 0; i < this.own.length; i++) { this.note(); const q: A = this.own[i]!; out.push(q); this.own[i] = new A(); } } }
const h = new Holds(); h.each(); for (const x of h.own) { const q: A = x; out.push(q); }
// (the call makes what it changes)
function parts(): number { const all: number[] = []; for (const k of [1, 2]) all.push(k); all.length = 1; return all.length; }
function around(xs: A[]): void { for (let i = 0; i < xs.length; i++) { parts(); const q: A = xs[i]!; out.push(q); } }
around([new A(), new A(), new A()]);
