// open: 7:37, 7:89, 7:104
// The prototype of a class is had by a name that is worked out too: what is stored into it, the class's instances have.
class P { declare k?: number; }
class C extends P { }
const out: any[] = [];
function at(o: any, k: string): any { return o[k]; }
function stored(c: C): void { const p: P = at(P, "prototype"); if (c.k === undefined) { p.k = 1; const q: undefined = c.k; out.push(q); } }
stored(new C());
