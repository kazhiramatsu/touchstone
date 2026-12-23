// open: 6:54, 6:172, 7:56, 7:135, 10:89, 10:155, 10:221, 11:70
// What the program puts on the global object under a name of its own is found there again.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; }
const out: any[] = [], say = (v: any): void => { out.push(v); }, g: any = globalThis;
(globalThis as any).kept = new A(); g["other"] = { in: new B() };
{ const x: any = g.kept; if (x instanceof A) { const y: B = x as any; say((y as any).a); } const z: any = (globalThis as any).other.in; if (typeof z === "object") { const y: A = z; say((y as any).b); } }
{ const x: any = g.never; if (x === undefined) { const y: A = new C() as any; say((y as any).c); } if (typeof x === "object") { const y: A = new C() as any; say(y); } }
// a pattern, a step and a loop store there too, and what is deleted is gone
[g.first] = [new C()]; for (g.each of [new D()]) say("each" in g); g.count = 1; g.count++; g.count += 1; g.late ??= new B();
{ const x: any = g.first, z: any = g.each, l: any = g.late; if (x instanceof C) { const y: A = x as any; say((y as any).c); } if (z instanceof D) { const y: A = z as any; say((y as any).d); } if (l instanceof B) { const y: A = l as any; say((y as any).b); } }
delete g.kept; { const x: any = g.kept; if (x === undefined) { const y: A = new D() as any; say((y as any).d); } } say(g.count);
say(globalThis.Math.max(1, 2));
console.log(out);
export { };
