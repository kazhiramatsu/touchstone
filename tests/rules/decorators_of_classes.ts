// open: 5:43, 6:37, 6:59, 6:72, 8:9, 8:44, 9:50, 9:71, 10:29, 11:9, 12:90, 13:22, 13:49, 14:170, 15:128, 15:158, 15:181, 15:194
// The decorators of a class are called when it has its methods, and before it has its static fields. Its own name holds nothing inside of it until they have run.
const lost = (...xs: any[]): any => xs[0], all: any[] = [];
const named = (c: new () => any, x: ClassDecoratorContext): void => { const s: string | undefined = x.name; lost(s, x.kind); all.push(c); };
@named class Plain { a = 1; static b = 1; static c(): number { return this.b; } }
{ const v0: number = new Plain().a, v1: number = Plain.b, v2: number = Plain.c(), v3: typeof Plain = Plain; lost(v0, v1, v2, v3); }
@named class Itself { static self(): any { return Itself; } static same: any = Itself; make(): Itself { return new Itself(); } }
{ const v0: typeof Itself = Itself.self(), v1: typeof Itself = Itself.same, v2: Itself = new Itself().make(); lost(v0, v1, v2); }
const early = (c: any, _x: any): void => { const v0: number = c.late, v1: number = c.now(), v2: number = new c().a; lost(v0, v1, v2); c.late = "s"; };
@early class Early { a = 1; static late = 1; static now(): any { return Early; } }
{ const v0: number = Early.late; lost(v0); }
const after = (_c: any, x: any): void => { x.addInitializer(function (this: any) { const v0: number = this.late; lost(v0); this.late = "s"; }); };
@after class After { static late = 1; } { const v0: number = After.late; lost(v0); }
const One = @named class { a = 1; }, Two = @named class Inner { a = 1; static in(): any { return Inner; } }; { const v0: number = new One().a, v1: number = new Two().a, v2: typeof Two = Two.in(); lost(v0, v1, v2); }
@named class Above { @((_f: any, _c: any) => (): string => "s") m(): number { return 1; } } @named class Below extends Above { override m(): number { return super.m(); } } { const v0: number = new Below().m(); lost(v0); }
@named class Counts { static #n = 0; static n(): number { return ++this.#n; } } { const v0: number = Counts.n(); lost(v0); }
// (one without a name, and what the decorators of its members are given to run with it)
const has = (_f: any, c: any): void => { c.addInitializer(function (this: any) { all.push(this); }); }, Nameless = class { @has static m(): any { return 1; } }; lost(Nameless);
export {};
// Node's own translation does otherwise: it does not know decorators.
