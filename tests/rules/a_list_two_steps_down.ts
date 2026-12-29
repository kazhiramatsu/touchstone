// open: 20:16, 20:79, 22:15, 22:85, 24:17, 24:79, 30:12, 30:37
// How long a list is that stands in a property of a property is known as well as of one that stands in a variable: until something is stored on the way
// to it, or done to it.
const make = (n: number): string[] => { const l: string[] = []; for (let i = 0; i < n; i++) l.push("a" + i); return l; };
class Nodes { constructor(public nodes: string[]) {} }
class Clause { constructor(public types: Nodes) {} }
class Holder {
  constructor(public clause: Clause) {}
  first(): string { if (this.clause.types.nodes.length !== 1) return ""; const s: string = this.clause.types.nodes[0]!; return s; }
  all(): string { let r = ""; for (let i = 0; i < this.clause.types.nodes.length; i++) { const s: string = this.clause.types.nodes[i]!; r += s; } return r; }
  copied(): string[] { const l = this.clause.types.nodes.slice(); for (let i = 0; i < this.clause.types.nodes.length; i++) l[i] = "x"; return l; }
  shorter(): void { if (this.clause.types.nodes.length > 1) this.clause.types.nodes.length = this.clause.types.nodes.length - 1; }
}
const h = new Holder(new Clause(new Nodes(make(1))));
console.log(h.first(), h.all(), h.copied().join("").toUpperCase());
h.shorter();
for (const one of h.clause.types.nodes) one.toUpperCase();
// Something is stored on the way to it.
const o = { a: { b: make(2) } }, p = { a: { b: make(2) } }, q = { a: { b: make(2) } }, u = { a: { b: make(2) } }, w = { a: { b: make(2) } };
const stored = (): string => { if (o.a.b.length > 0) { o.a = { b: [] }; const s: string = o.a.b[0]!; return s; } return ""; };
const put = (x: any, k: string, v: unknown): void => { x[k] = v; };
const named = (): string => { if (p.a.b.length > 0) { put(p, "a", { b: [] }); const s: string = p.a.b[0]!; return s; } return ""; };
const cut = q.a.b;
const emptied = (): string => { if (q.a.b.length > 0) { cut.length = 0; const s: string = q.a.b[0]!; return s; } return ""; };
const another = u.a.b;
const kept = (): string => { if (w.a.b.length > 0) { another.length = 0; const s: string = w.a.b[0]!; return s; } return ""; };
// A copy is as long as the list was, not as another one is that stands there since.
const c = { a: { b: make(1) } };
const longer = (): string[] => { const l = c.a.b.slice(); c.a = { b: make(4) }; for (let i = 0; i < c.a.b.length; i++) if (i > 2) l[i] = "x"; return l; };
for (const one of longer()) { const s: string = one; console.log(s); }
console.log(stored(), named(), emptied(), kept());
