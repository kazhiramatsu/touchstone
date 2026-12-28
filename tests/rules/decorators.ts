// open: 5:224, 7:13, 7:20, 7:294, 7:294, 7:326, 7:336, 8:24, 8:37, 8:47, 8:60, 8:93, 8:106, 8:117, 8:130, 8:188, 8:201, 14:76, 14:112, 14:130, 14:148, 16:48, 16:65, 17:16, 18:92, 18:127, 21:88, 21:89, 23:45, 23:63, 23:140, 26:191, 27:85, 27:98, 27:105, 27:118, 29:48, 29:160
// A decorator is called with what stands in the class by then and an object that tells it of that, the last one first, and what it gives takes the place.
const lost = (...xs: any[]): any => xs[0], seen: any[] = [];
type M = (this: any, x: number) => number;
const plus = (f: M, c: ClassMethodDecoratorContext): M => { const kind: string = c.kind, name: string | symbol = c.name, fixed: boolean = c.static, own: boolean = c.private; lost(kind, name, fixed, own, c.metadata); return function (this: any, x: number): number { return f.call(this, x) + 1; }; };
const text = (_f: any, _c: any): any => (): string => "s", none = (f: any, c: any): void => { seen.push(f, c); }, bound = (f: any, c: any): void => { c.addInitializer(function (this: any) { this[c.name] = f.bind(this); }); };
class Box { a = 1; @plus one(x: number): number { return this.a + x; } @text two(): number { return 1; } @none three(): number { return 1; } @text @plus four(_x: number): number { return 1; } @plus @text five(_x: number): number { return 1; } @plus static six(x: number): number { return x; } @bound seven(): number { return this.a; } @none ["ei" + "ght"](): number { return 1; } }
{ const b = new Box(), v0: number = b.one(1), v1: number = b.two(), v2: number = b.three(), v3: number = b.four(1), v4: string = b.five(1) as any, v5: number = Box.six(1), { seven } = b, v6: number = seven(); lost(v0, v1, v2, v3, v4, v5, v6); }
// a getter and a setter have theirs each, and an `accessor` hands over both
const half = (f: (this: any) => number, _c: ClassGetterDecoratorContext): (this: any) => number => function (this: any): number { return f.call(this) + 1; }, stored = (f: any, _c: any): any => function (this: any, _x: any): void { f.call(this, "s"); };
const both = (v: ClassAccessorDecoratorTarget<any, number>, c: ClassAccessorDecoratorContext<any, number>): ClassAccessorDecoratorResult<any, number> => ({ get() { return v.get.call(this) + 1; }, set(x) { v.set.call(this, x); }, init(x) { lost(c.access.has(this)); return x + 1; } });
const got = (_v: any, _c: any): any => ({ get: (): string => "s" }), begun = (_v: any, _c: any): any => ({ init: (x: any): any => [x] });
class Pair { #a = 1; @half get a(): number { return this.#a; } @none set a(x: number) { this.#a = x; } b: any = 1; @none get c(): any { return this.b; } @stored set c(x: any) { this.b = x; } @both accessor d = 1; @got accessor e: any = 1; @begun accessor f: any = 1; @both static accessor g = 1; }
{ const p = new Pair(); p.a = 1; p.c = 1; p.d = 2; const v0: number = p.a, v1: number = p.b, v2: number = p.d, v3: number = p.e, v4: number = p.f, v5: number = Pair.g; lost(v0, v1, v2, v3, v4, v5); }
// (each is given what the ones behind it have left)
const were = (f: any, _c: any): any => { const x: number = f(), y: string = f(); lost(x, y); };
class Behind { @were @none a(): any { return 1; } @were @text b(): any { return 1; } @were @none static c(): any { return 1; } }
const later: any[] = [], pairs = (v: any, _c: any): any => { later.push((): any => { const x: number = v.get.call(new Two()), y: string = v.get.call(new Two()); lost(x, y); }); };
class Two { @pairs @none accessor a: any = 1; @pairs @got accessor b: any = 1; } lost(Behind); for (const f of later) f();
// what is given for a field makes its first value of the one that is written
const next = (_v: undefined, _c: ClassFieldDecoratorContext): (x: number) => number => (x) => x + 1, list = (_v: any, _c: any): any => (x: any): any => [x], filled = (_v: any, _c: any): any => (x: undefined): number => { lost(x); return 1; };
class Fields { @next a = 1; @list b: any = 1; @list @next c: any = 1; @filled d!: number; @none e = 1; @next static f = 1; @list static #g: any = 1; static g(): any { return this.#g; } @next ["h" + 1]: number = 1; }
{ const f = new Fields(), v0: number = f.a, v1: number = f.b, v2: number = f.c, v3: number = f.d, v4: number = f.e, v5: number = Fields.f, v6: number = Fields.g(); lost(v0, v1, v2, v3, v4, v5, v6); }
// how it is called: `@a.b` for a, a factory with what it was given, and what a test chooses
const o = { k: 1, d(this: any, _v: any, _c: any): any { const k: number = this.k; lost(k); return undefined; } }, made = (x: number) => (_v: any, _c: any): any => { const y: number = x; lost(y); return undefined; };
class Ways { @o.d a(): number { return 1; } @(o["d"]) b(): number { return 1; } @made(1) c(): number { return 1; } @(lost(1) ? text : none) d(): number { return 1; } @((_v: any, _c: any) => () => "s") e(): number { return 1; } }
{ const w = new Ways(), v0: number = w.a(), v1: number = w.b(), v2: number = w.c(), v3: number = w.d(), v4: number = w.e(); lost(v0, v1, v2, v3, v4); }
// what it is told of the member asks any object for that
const asks = (_v: any, c: any): any => { const v0: number = c.access.get({ m: "s" }), v1: boolean = c.access.has({}), x: any = {}; c.access.set?.(x, 1); const v2: number = x.m; lost(v0, v1, v2); };
class Asked { @asks m: any = 1; } new Asked();
const called = (_f: any, c: any): void => { const x: symbol = c.name; lost(x); }; class Symbolic { @called [Symbol.iterator](): any { return 1; } } lost(Symbolic);
export {};
// Node's own translation does otherwise: it does not know decorators.
