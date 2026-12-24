// open: 13:31, 14:25, 14:38, 15:43, 16:46, 18:65, 19:75, 21:71, 22:37, 22:66, 25:19
// A property may have been given any of many functions for its accessor. Whoever reads it runs each of them: it gets the object that
// is asked, and what is stored; and that is so for every property that has them, and for every object that is asked.
class A { a = 1; }
class B { b = 2; }
class Above { mine: any = undefined; }
class Left extends Above { l = 1; }
class Right extends Above { r = 1; }
const used: { (v: A): void } = (v: any): void => { }, left: { (v: Left): void } = (v: any): void => { };
const kept: any = { }, any = (n: number): any => many[n + Number(0)];
const many: any[] = [() => 0, () => 1, () => 2, () => 3, () => 4, () => 5, () => 6, () => 7, () => 8, () => new B(), function (this: any) { kept.self = this; }, function (this: any, v: any) { kept.stored = v; }, function (this: any) { return this.mine; }];
const give = (o: any, k: string, n: number): void => { Object.defineProperty(o, k, { get: any(n), set: any(n), configurable: true }); };
const one: any = { mine: 1 }, text: string = "a".trim();
give(one, "a", 9); used(one.a); used(one[text]);
give(one, "c", 11); one.c = new B(); used(kept.stored);
give(one, "d", 12); one.mine = new B(); used(one.d);
give(Above.prototype, "e", 10);
for (const o of [new Left(), new Right()] as any[]) { o.e; left(kept.self); }
for (const o of [new Left(), new Right()] as any[]) { o["e".trim()]; left(kept.self); }
// and so is one that the class has written itself, whatever spells its name
class Written { get g(): any { return new B(); } set g(v: any) { used(v); } }
const written: any = new Written(), g: string = "g".trim(); used(written[g]); written[g] = new B();
// what nobody has given any has none
const own: any = { a: new A(), b: 1 };
used(own.a); used(own[["a"][Number(0)]!]);
