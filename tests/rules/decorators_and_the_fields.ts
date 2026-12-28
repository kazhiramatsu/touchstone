// open: 6:11, 6:35, 7:23, 7:35, 8:23, 8:36, 9:23, 9:43, 9:56, 10:47, 11:49, 12:50, 13:30, 13:92, 14:166, 15:23, 15:58, 16:19, 19:47, 21:89, 28:62, 28:89
// What decorators add runs with an instance, or with a class, before that has its first field, or as a field gets its value: it may look at it, and store.
const add = (_v: any, c: any): any => { c.addInitializer(function (this: any) { this.a = "s"; }); };
const init = (_v: any, c: any): any => function (this: any, x: any) { this.a = "t"; return x; };
const inside = (_v: any, c: any): any => ({ init: init(0, c) });
class A { @add b = 1; a: any = 1; c: number = this.a; }
class B { a: any = 1; @add b = 1; c: number = this.a; }
class C { a: any = 1; @init b = 1; c: number = this.a; }
class D { a: any = 1; c: number = this.a; @init b = 1; @init d: number = this.a; }
class E { a: any = 1; @inside accessor b = 1; c: number = this.a; }
class F { static a: any = 1; @add static b = 1; static c: number = this.a; }
class G { static a: any = 1; @init static b = 1; static c: number = this.a; }
class H { static a: any = 1; static c: number = this.a; @init static b = 1; static { const x: number = this.a; } }
class I { static a: any = 1; @init static b = 1; static { if (typeof this.a !== "number") this.a = 1; const x: number = this.a; } @init static c = 1; static { const x: number = this.a; } }
class J { a: any = 1; @init b = 1; constructor() { const x: number = this.a; } }
class K { a: any; @init b = 1; constructor() { this.a = 1; const x: number = this.a; } }
class L { a: any = 1; c: any = typeof this.a === "number" ? [this.a, class { @add static x = 1; }, this.a] : 0; }
new A(); new B(); new C(); new D(); new E(); new J(); new K(); new L();
class Names { @((_v: any, _c: any) => { const x: number = Names.late; void x; }) m(): number { return 1; } static late = 1; }
class Own { @((_v: any, _c: any) => { }) m(): any { return this.#k(); } #k(): any { return Own; } static self: any = Own; } const own: typeof Own = Own.self, k: typeof Own = new Own().m();
const peek = (_f: any, c: any): void => { c.addInitializer(function (this: any) { const x: number = this.late; void x; }); };
class Peeked { @peek static m(): number { return 1; } static late = 1; }
// (one that does not look at its `this` sees nothing)
const lost = (...xs: any[]): any => xs[0], all: any[] = [];
const plus = (_v: undefined, c: ClassFieldDecoratorContext) => { c.addInitializer(() => { all.push(c.name); }); return (x: number): number => x + 1; };
const log = <T, A extends any[], R>(f: (this: T, ...args: A) => R, c: ClassMethodDecoratorContext) => { c.addInitializer(function () { all.push(c.name); }); return function (this: T, ...args: A): R { all.push(args); return f.apply(this, args); }; };
const filled = (_v: undefined, _c: any) => (_x: any): string => "s";
class Kept { @plus b: number = 1; a = 1; @filled s!: string; c: number = this.b; @log m(x: number): number { return x + this.b + this.a; } @plus static d = 1; static e = this.d; }
const it = new Kept(), x: number = it.b, y: number = it.m(1), z: number = Kept.d + Kept.e, w: string = it.s; lost(x, y, z, w);
export {};
// Node's own translation does otherwise: it does not know decorators.
