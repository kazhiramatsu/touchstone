// open: 4:48, 4:49, 11:31, 11:60, 12:76, 13:16, 13:54, 13:65, 13:99, 14:61, 14:112, 14:132, 15:26, 15:57, 15:116, 15:138, 16:93, 16:116, 17:92, 17:149, 20:54, 20:79, 20:92, 20:102, 21:58, 21:94, 21:106, 21:152, 21:165, 22:142, 22:155, 23:128, 23:141, 24:166, 24:179, 25:100, 25:113, 26:110, 26:131, 28:62, 28:125, 28:138, 29:26, 29:79, 29:90, 29:129, 30:106, 31:88, 34:33, 34:169, 35:15, 35:78, 36:59, 36:87, 37:50, 37:81, 38:13, 38:53, 38:142, 38:162, 38:185, 41:9, 41:30, 42:32, 42:82, 42:136, 42:159, 43:116, 43:169, 43:191, 44:87, 46:76, 46:185, 47:9, 48:83, 50:150
// What a class has itself it has before anybody can look at it: its methods and accessors, and its fields as long as nothing that they begin with
// does anything with the class. (Outside of the class nobody can name it until it is done.)
const lost = (...xs: any[]): any => xs[0], n = (x: number): number => x, s = (x: string): string => x;
class Plain { static a = 1; static b = n(Plain.a + 1); static #c = "c"; static c(): string { return this.#c; } static get d(): number { return this.a; } static f = (): number => Plain.a; }
{ const v0: number = Plain.a, v1: number = Plain.b, v2: string = Plain.c(), v3: number = Plain.d, v4: number = Plain.f(); lost(v0, v1, v2, v3, v4); }
class Below extends Plain { static e = Plain.a; }
{ const v0: number = Below.a, v1: number = Below.e, v2: number = Below.d; lost(v0, v1, v2); } const g = (c: typeof Plain): number => c.a; g(Plain); g(Below);
// (this one is shown while it is made, and what comes after that is not there yet)
class Shown { static a = 1; static b = lost(this, n((Shown as any).c)); static c = 2; }
{ const v0: number = Shown.a, v1: number = Shown.b as any, v2: number = Shown.c; lost(v0, v1, v2); }
class Asked { static a = lost(() => n(Asked.b))(); static b = 1; } { const v0: number = Asked.b; lost(v0); }
class Called { static m(): number { return this.b; } static a = this.m(); static b = 1; } { const v0: number = Called.a; lost(v0); }
class Got { static get g(): any { return (this as any).b; } static a: number = this.g; static b = 1; } { const v0: number = Got.a, v1: number = Got.b; lost(v0, v1); }
class Arrow { static f = (): number => (this as any).b; static a: number = lost(this.f)(); static b = 1; } { const v0: number = Arrow.a, v1: number = Arrow.b; lost(v0, v1); }
class Handed { static a = [Handed]; static b = lost(Handed.a)[0].c; static c = 1; } { const v0: number = Handed.b, v1: number = Handed.c; lost(v0, v1); }
class Above { static make(): any { return (this as any).c; } } class Super extends Above { static b: number = super.make(); static c = 1; } { const v0: number = Super.c; lost(v0); }
// `new` runs what makes an instance
class One { static it = new One(); static count = 0; k = 1; } { const v0: number = One.it.k, v1: number = One.count; lost(v0, v1); }
class Two { static it = new Two(); static count = 1; k = Two.count; } { const v0: number = Two.it.k, v1: number = Two.count; lost(v0, v1); }
class Three { static it = new Three(); static count = 1; k: number; constructor() { this.k = this.m(); } m(): number { return Three.count; } } { const v0: number = Three.it.k; lost(v0); }
class ThreeToo { static it = new ThreeToo(); static count = 1; k: any; constructor() { this.k = (this.constructor as any).count; } } { const v0: number = ThreeToo.it.k; lost(v0); }
class ThreeOf { static it = new ThreeOf(); static count = 1; k: any = this.g; get g(): any { return ThreeOf.count; } } { const v0: number = ThreeOf.it.k; lost(v0); }
class Asking { k: any; constructor() { this.k = (new.target as any).count; } } class ThreeUp extends Asking { static it = new ThreeUp(); static count = 1; } { const v0: number = ThreeUp.it.k; lost(v0); }
class Four { static it = new Four(); static count = 1; k = lost(this).constructor.count; } { const v0: number = Four.it.k; lost(v0); }
class Five { static it = new Five(); static k = lost(Five.it).constructor.count; static count = 1; } { const v0: number = Five.k, v1: number = Five.count; lost(v0, v1); }
class Six { static it = [new Six(1)]; static self: any = { at: this }; static count = 1; constructor(public k: number) { } } { const v0: number = Six.it[0]!.k, v1: number = Six.count; lost(v0, v1); }
class Seven { static it = new Seven(this); static count = 1; k: number; constructor(c: any) { this.k = c.count; } } { const v0: number = Seven.it.k; lost(v0); }
class Eight { static f = function (this: any): number { return this.count; }; static k = Eight.f(); static count = 1; } { const v0: number = Eight.k; lost(v0); }
class Nine { static k = lost(class { static in = (Nine as any).count; }).in; static count = 1; } { const v0: number = Nine.k; lost(v0); }
class Ten { static k = lost(class extends lost(this) { }); static count = 1; } { const v0: number = Ten.count; lost(v0); }
class Eleven { static k = (): number => Eleven.a; static a = 1; static f = lost((): number => Eleven.a)(); static count = 1; } { const v0: number = Eleven.count, v1: number = Eleven.k(), v2: number = Eleven.f; lost(v0, v1, v2); }
// a block gives a field its value where nobody has looked at it before, and nowhere else
class Block { static a: number; static b: number; static c: number; static { this.a = 1; { Block.c = 3; } if (lost(true)) this.b = 2; } } { const v0: number = Block.a, v1: number = Block.b, v2: number = Block.c; lost(v0, v1, v2); }
class Early { static a: number; static { lost(this); this.a = 1; } } { const v0: number = Early.a; lost(v0); }
class Late1 { static { (this as any).a = 1; lost(this); } static a: number; } { const v0: number = Late1.a; lost(v0); }
class Again { static { (this as any).once = 1; } static once: number; } { const v0: number = Again.once; lost(v0); }
class Set { static b = 0; static set v(x: number) { this.b = (this as any).late; void x; } static { this.v = 1; } static late = 1; } { const v0: number = Set.b, v1: number = Set.late, v2: number = Set.v; lost(v0, v1, v2); }
class Setting { static get a(): any { return 1; } static set a(v: any) { lost(v); } }
class Set1 extends Setting { static { this.a = 1; } static b = 2; } class Set2 extends Setting { static override a: number; static { this.a = 1; } static b = 2; } delete (Setting as any).a;
{ const v0: number = Set1.a, v1: number = Set1.b, v2: number = Set2.a, v3: number = Set2.b; lost(v0, v1, v2, v3); }
class Tagged { static a = lost(function (this: any): number { return this.b; }); static c: number = this.a`x`; static b = 1; } { const v0: number = Tagged.c, v1: number = Tagged.b; lost(v0, v1); }
class Asks { static get at(): any { return (this as any).b; } } class Upper extends Asks { static override at = 2; static a: number = super.at; static b = 1; } { const v0: number = Upper.a, v1: number = Upper.b; lost(v0, v1); }
class Took { static a = 1; static c = delete (this as any).a; static b = 1; } { const v0: number = Took.a, v1: number = Took.b; lost(v0, v1); }
// it can be taken away, also from the class above
class Gone { static a = 1; static b = 2; } delete (Gone as any).a; { const v0: number = Gone.a, v1: number = Gone.b; lost(v0, v1); } class Under extends Gone { static c = 3; } { const v0: number = Under.a, v1: number = Under.b, v2: number = Under.c; lost(v0, v1, v2); }
{ const v0: { a: number } = Under, v1: { b: number } = Under, v2: { c: number } = Under; lost(v0, v1, v2); }
class Any { static a = 1; static b = 2; } delete (Any as any)[lost("b")]; { const v0: number = Any.a; lost(v0); }
// (a name that is worked out)
const key: any = lost("k"); class Worked { static [key] = 1; static a = 2; static ["b"] = 3; } { const v0: number = Worked.a, v1: number = Worked.b, v2: number = (Worked as any).k; lost(v0, v1, v2); }
export {};
