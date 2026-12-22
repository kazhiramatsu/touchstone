// open: 9:54
// (nothing else here says that a function's `prototype` is asked for: src/lower.ts, `makers`)
class A { a = 1; }
class B { b = 2; }
function F(): void { }
const all: any = { prototype: { k: new A() } };
Object.assign(F, all);
for (const v of Object.values(all) as any[]) { const x: A = v.k; console.log(x); }
for (const v of Object.values(all) as any[]) { const x: B = v.k; console.log(x); }
