// open: 8:16, 8:66
// The length of a list that stands in a property says nothing of the next one that is found there, where a getter on the way gives another each time.
const make = (n: number): string[] => { const l: string[] = []; for (let i = 0; i < n; i++) l.push("a" + i); return l; };
class Nodes { constructor(public nodes: string[]) {} }
const none = new Nodes(make(0)), some = new Nodes(make(1));
class Turns { n = 0; get a(): Nodes { return this.n++ ? none : some; } }
const t = new Turns();
const turned = (): string => { if (t.a.nodes.length > 0) { const s: string = t.a.nodes[0]!; return s; } return ""; };
console.log(turned());
