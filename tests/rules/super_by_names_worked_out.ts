// open: 3:11, 4:11, 8:64, 8:108, 9:21, 9:60, 9:102, 10:6, 11:6, 12:6, 13:25, 14:25, 19:26, 21:74, 22:34, 22:66, 22:102, 22:133, 23:6, 24:6, 29:125, 30:28, 31:82, 32:31, 33:6, 33:46, 38:6, 40:71, 40:102, 41:6
// `super[k]` with a name that is worked out finds, calls and stores what it does by one that is written.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A(), at = (k: string): string => [...k].join("");

const o: any = { __proto__: { x: there, m() { return there; }, get g(): any { return (this as any).own; }, set g(v: any) { (this as any).own = v; } },
  own: right, reads(k: string) { return super[k]; }, calls(k: string) { return super[k](); }, stores(k: string) { super[k] = there; } };
used(o.reads(at("x")));
used(o.calls(at("m")));
used(o.reads(at("g")));
o.stores(at("g")); used(o.own);
o.stores(at("y")); used(o.y);

// the name is worked out by code of the program's
let asked: any = right;
const name: any = { toString(): string { asked = there; return "x"; } };
void o.reads(name); used(asked);

class S { static m(): any { return there; } static get g(): any { return this.held; } static held: any = right; }
class T extends S { static calls(k: string): any { return (super[k as "m"] as any)(); } static reads(k: string): any { return super[k as "g"]; } static override held: any = there; static override m(): any { return right; } }
used(T.calls(at("m")));
used(T.reads(at("g")));

// each way by itself. (Among what all objects have nothing is an H)
class H { held: any = there; }
const h = new H();
const got: any = ({ __proto__: { get g(): any { return (this as any).own; } }, own: h, reads(k: string): any { return super[k as "toString"]; } } as any).reads(at("g"));
if (got instanceof H) used(got.held);
const stands: any = ({ __proto__: { x: h }, reads(k: string): any { return super[k as "toString"]; } } as any).reads(at("x"));
if (stands instanceof H) used(stands.held);
used(({ reads(k: string): any { return super[k as "toString"]; } } as any).reads(at("toString")));

// what is found is called for `this`
class S1 { static whose(): any { return (this as any).held; } static held: any = right; }
class T1 extends S1 { static override held: any = there; static calls(): any { return super.whose(); } }
used(T1.calls());
class S2 { static whose(): any { return (this as any).held; } static held: any = right; }
class T2 extends S2 { static override held: any = there; static calls(k: string): any { return super[k as "whose"](); } }
used(T2.calls(at("whose")));
