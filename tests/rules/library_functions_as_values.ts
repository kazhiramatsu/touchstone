// open: 7:67, 7:113, 7:165, 7:246, 8:66, 9:102, 10:85, 10:193, 11:91, 13:146, 14:31, 14:126, 17:114, 18:67, 19:9, 19:13, 19:179
// A function of the library's that has got a name of its own does what it does where it is written out: one that a pattern
// takes out of what has it, that of a constant, and what the global object has.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; }
const out: any[] = [], say = (v: any): void => { out.push(v); }, o: any = { v: new A() }, g: any = { v: new B(), get w(): any { return new C(); } };
const { keys, values, entries: pairs, freeze = (): any => new D() } = Object;
{ const x: any = values(o)[0]; if (typeof x === "object") { const y: B = x; say((y as any).a); } const z: any = pairs(g)[0]![1]; if (typeof z === "object") { const y: A = z; say((y as any).b); } const k: any = keys(o)[0]; if (k === "v") { const y: A = new C() as any; say((y as any).c); } }
{ const x: any = freeze(o).v; if (typeof x === "object") { const y: B = x; say((y as any).a); } }
const O = Object; { const x: any = O.values(g); for (const each of x) if (each instanceof C) { const y: A = each as any; say((y as any).c); } }
{ const x: any = globalThis.Object.values(o)[0]; if (typeof x === "object") { const y: B = x; say((y as any).a); } const n: any = globalThis.Math.max(1, 2); if (typeof n === "number") { const y: A = new C() as any; say((y as any).c); } }
{ const { parse } = globalThis.JSON; const x: any = parse("[1]"); if (x[0] === 1) { const y: A = new C() as any; say((y as any).c); } say(globalThis.parseInt("7", 10) + globalThis.Number("1")); }
// what a text is made of is asked for its own way to become one
let made: any; const { stringify } = JSON; say(stringify({ toJSON: (): any => { made = new D(); return 1; } })); if (made !== undefined) { const y: A = made; say((y as any).d); }
const { max } = Math; say(max({ valueOf: (): any => { made = new B(); return 1; } } as any)); if (made instanceof B) { const y: A = made as any; say((y as any).b); }
say([Object.keys, Object.values].map((f: any) => f(o).length)); say([[1], 2].map(Array.isArray));
// another thing with the name is that
{ const Object: any = { values: () => [new D()] }; const { values } = Object; const x: any = values(o)[0]; const y: A = x; say((y as any).d); }
{ const globalThis: any = { Math: { max: () => new D() } }; const y: A = globalThis.Math.max(1); say((y as any).d); }
{ const g = globalThis as unknown as { btoa(s: any): string }; made = undefined; say(g.btoa({ toString: () => { made = new C(); return "t"; } })); if (made instanceof C) { const y: A = made as any; say((y as any).c); } }
console.log(out);
// in part: 6:7, 9:7, 9:36, 11:9, 13:22, 14:7
