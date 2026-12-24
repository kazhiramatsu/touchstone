// open: 5:1, 8:1, 8:14, 8:38, 8:54, 9:1, 9:28, 9:59, 10:15, 11:1, 11:24, 11:40, 11:55, 12:9, 13:9, 17:29
// tested: ; open: 5:1, 8:1, 8:14, 8:38, 8:54, 9:1, 9:28, 9:59, 10:15, 11:1, 11:24, 11:40, 11:55, 12:9, 12:10, 13:9, 13:10, 17:29
// With a third argument `Reflect.construct` makes an object that inherits from what stands under `prototype` there, from its beginning on:
// in the constructor `this` is an instance of the other class already.
class A { a = 1; }
class B { b = 2; }
const used: { (v: any, x: A): void } = (v: any, x: any): void => { };
class Made { constructor() { used(1, this as any); } m(): any { return new A(); } }
class Below extends Made { constructor() { super(); const x: Below = this; } }
class Other { m(): any { return new B(); } }
class Same extends A { constructor() { super(); const x: Same = this; } }
used(1, (Reflect.construct(Made, [], Other) as any).m());
used(2, (Reflect.construct(Below, [], Other) as any).m());
const by: any = [[Same, [], Other]];
Reflect.construct(Same, [], Same);
used(3, Reflect.construct(Same, []));
for (const v of by) used(4, (Reflect.construct as any)(...v).m());
