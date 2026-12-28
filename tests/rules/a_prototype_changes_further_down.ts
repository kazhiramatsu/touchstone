// open: 8:39
// What is asked for by its name stands in front of what changes a prototype: a method is another one from then on.
const g: { x?: number } = { x: 1 };
if ("x" in g) { const n: number | undefined = g.x; console.log(n); }
class C { f(): void { } }
const P: any = C.prototype, c = new C();
P.f = () => { g.x = undefined; };
if (g.x !== undefined) { c.f(); const n: number = g.x; console.log(n); }
export {};
