// open: 14:41, 17:41
// `o[k]` where k is one of the names that the library has just listed of `o` is what `o` has itself, and nothing that all objects inherit.
class A { a = 1; }
class B { b = 1; }
function all(o: Record<string, A>): A[] { const r: A[] = []; for (const k of Object.keys(o)) { const v: A = o[k]!; r.push(v); } return r; }
console.log(all({ x: new A(), y: new A() }).length);
const m: { [k: string]: A } = {};
m["z" + 1] = new A();
Object.keys(m).forEach((k) => { const v: A = m[k]!; console.log(v.a); });
Object.keys(m).filter((k) => k.length > 0).sort().map((k) => { const v: A = m[k]!; console.log(v.a); });
for (const k in m) { const v: A = m[k]!; console.log(v.a); }
// what its accessors give is what it has, and so is what a constructor puts there
const g: any = { get p(): B { return new B(); }, q: new A() };
for (const k of Object.keys(g)) { const v: A = g[k]; console.log(v); }
class C { x = new A(); y: any = new B(); m(): number { return 1; } }
const c: any = new C();
for (const k of Object.keys(c)) { const v: A = c[k]; console.log(v); }
