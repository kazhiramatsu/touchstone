// What is spread into an object has the names that its type says, and so has the object: nothing there may be undefined.
class B { b = 2; }
interface O { x: B; n?: number }
const a = { x: new B() }, c: O = { ...a }, d: O = Object.assign({}, a), e: O = { ...a, n: 1 };
const with2 = (o: O): O => ({ ...o, n: 2 });
console.log(c.x.b, d.x.b, e.x.b, with2(a).x.b, with2(c).x.b);
const defaults: { x: B; n: number } = { x: new B(), n: 0 }, set = (o: Partial<O>): { x: B; n: number } => ({ ...defaults, ...o });
console.log(set({ n: 1 }).x.b, set({ x: new B() }).n, set({}).x.b);
// (the rest of a pattern, a type of several, one parameter's, and a getter)
const { n: taken, ...rest } = defaults, r: { x: B } = rest, other = ({ n, ...more }: { x: B; n: number }): { x: B } => more;
const either = (o: { x: B; k: "a" } | { x: B; k: "b"; z: number }): { x: B; k: string } => ({ ...o }), more = <T extends { x: B }>(o: T): T & { n: number } => ({ ...o, n: 1 });
const lazy = { get x(): B { return new B(); } }, l: O = { ...lazy };
console.log(taken, r.x.b, other(defaults).x.b, either({ x: new B(), k: "a" }).x.b, more(a).x.b, l.x.b);
const merged: O & { y: B } = Object.assign({}, a, { y: new B() }), into: O = Object.assign({ n: 3 } as { n: number }, a);
const some = (u: { n: number } | { x: B }): { x: B; n: number } => ({ ...defaults, ...u }); console.log(some({ n: 1 }).x.b, some(a).n);
console.log(merged.x.b, merged.y.b, into.x.b, into.n);
