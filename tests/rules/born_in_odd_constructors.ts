// open: 6:62, 6:70, 7:40, 7:62, 7:73, 14:26, 14:49, 15:62, 15:70, 23:26, 23:51, 24:62, 24:70, 30:12, 30:26, 31:62, 31:70, 37:12, 38:62, 38:70, 137:5
// When an instance first has what its class gives it: a class below `Map`, `super.m()` in a field, `this` in what `super()`
// is handed, a constructor of three statements, and one that returns early.
{
class A1 { kind: number = 2; }
function check(x: A1 | M1): void { if (x.kind !== 1) { const a: A1 = x as A1; console.log(a); } }
class M1 extends Map<number, number> { kind: number = 1; set(k: number, v: number): this { check(this); return super.set(k, v); } }
check(new A1());
console.log(new M1([[1, 2]]).size);
}
{
class A2 { kind: number = 2; }
class Base2 { m(): number { check(this as any); return 0; } }
class D2 extends Base2 { x: number = super.m(); kind: number = 1; }
function check(x: A2 | D2): void { if (x.kind !== 1) { const a: A2 = x as A2; console.log(a); } }
check(new A2());
console.log(new D2().x);
}
{
class A3 { kind: number = 2; }
let hook: () => void = () => {};
class Base3 { constructor(f: () => void) { hook = f; } }
class D3 extends Base3 { x: number = (hook(), 0); kind: number = 1; constructor() { super(() => check(this)); } }
function check(x: A3 | D3): void { if (x.kind !== 1) { const a: A3 = x as A3; console.log(a); } }
check(new A3());
console.log(new D3().x);
}
{
class A4 { kind: number = 2; }
class D4 { kind: number; x: number; constructor() { check(this); this.kind = 1; this.x = 0; } }
function check(x: A4 | D4): void { if (x.kind !== 1) { const a: A4 = x as A4; console.log(a); } }
check(new A4());
console.log(new D4().x);
}
{
class A5 { kind: number = 2; }
class D5 { kind: number; constructor(early: boolean) { if (early) return; this.kind = 1; } }
function check(x: A5 | D5): void { if (x.kind !== 1) { const a: A5 = x as A5; console.log(a); } }
check(new A5());
check(new D5(true));
}
