// open: 9:12, 9:37
// A copy is as long as the list that was found when it was made, not as the next one that a getter on the way gives.
const make = (n: number): string[] => { const l: string[] = []; for (let i = 0; i < n; i++) l.push("a" + i); return l; };
class Nodes { constructor(public nodes: string[]) {} }
const one = new Nodes(make(1)), four = new Nodes(make(4));
class Grows { n = 0; get a(): Nodes { return this.n++ ? four : one; } }
const g = new Grows();
const grown = (): string[] => { const l = g.a.nodes.slice(); for (let i = 0; i < g.a.nodes.length; i++) if (i > 2) l[i] = "x"; return l; };
for (const each of grown()) { const s: string = each; console.log(s); }
