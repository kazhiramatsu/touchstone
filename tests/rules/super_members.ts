// open: 17:24, 17:25, 17:28, 17:67, 17:79, 18:24, 18:25, 18:29, 18:54, 18:72, 19:24, 19:25, 19:28, 19:32, 19:79, 19:80, 19:83, 19:106, 19:138, 22:9, 22:10, 22:13, 22:16, 23:38, 23:77, 23:97, 23:108, 23:185, 23:234, 23:242
// `super.m()` is the method of the class above, whatever the object's own class has, and runs with the same `this`.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "string" ? x : "."; };
class Top { tag: any = b; m(x?: any): any { return x ?? a; } me(): any { return this; } get v(): any { return this.tag; } over(): any { return a; } made(): any { return new Top(); } }
class Mid extends Top { m(x?: any): any { return [super.m(x), super.m()]; } me(): any { return super.me(); } get v(): any { return super.v; } over(): any { return b; } }
class Low extends Mid {
  tag: any = a;
  m(x?: any): any { const f = (): any => super.m(x); return f(); } over(): any { return [super.over(), super["over"]()]; } field: any = super.over(); skip(): any { return super.made(); }
  text(): any { return [super.toString(), super.valueOf(), super.constructor]; } read(): any { const f: any = super.m; return f; } call(): any { return super.m?.(b); } none(): any { return (super.hi as any); }
  hi(): any { return 1; }
}
interface Mid { hi(): any }
{ const l = new Low(), [x, y]: [A, A] = l.m(b), me: Low = l.me(), v: A = l.v, v1: A = new Mid().v; see(x); see(y); see(me.v); see(v); see(v1); }
{ const l = new Low(), [no, no1]: [A, A] = l.over(), no2: A = l.field, t: Low = l.skip(); see(no); see(no1); see(no2); void t; }
{ const l = new Low(), [s, it, c]: [A, Low, A] = l.text(), f: any = l.read(), [p, q]: [A, A] = l.call(), none: A = l.none(); see(s); see(it.over); void c; void f; see(p); see(q); see(none); }
class Plain { toString(): string { return "p"; } } class Text extends Plain { toString(): string { return super.toString() + "t"; } } see(String(new Text()));
class Fixed { static who(): any { return this; } static what: any = a; static is(): any { return b; } } class Under extends Fixed { static who(): any { return [super.who(), super.what, super.is()]; } }
{ const [w, x, y]: [A, A, A] = Under.who(); see(w); see(x); see(y); }
class Names extends Map<string, A> { get(k: string): A | undefined { return super.get(k); } set(k: string, v: A): this { return super.set(k, v); } } { const n = new Names([["k", a]]), ok: A = n.get("k")!, n1 = new Names([["k", b]]), no: A = n1.get("k")!; see(ok); see(no); }
console.log("", out);
