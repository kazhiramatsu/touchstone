// open: 10:5, 21:29, 29:9, 35:9, 43:9, 50:9, 54:3, 54:14, 55:9, 57:9, 57:22, 64:9, 70:25, 71:9, 76:30, 77:9, 82:9, 82:22
// Class getters and methods (`Read.member`) do not yield undefined unless shadowed, deleted, or relinked.
{
  class Base {
    other?: number;
    get self(): Base { return this; }
    get val(): number { return 1; }
    get #priv(): number { return 2; }
    readPriv(): number { return this.#priv; }
    m(): number { return 3; }
  }
  class Sub extends Base {
    get subVal(): number { return super.val; }
  }
  const b = new Base();
  delete b.other;
  const s = new Sub();
  const v1: Base = b.self;
  const v2: number = s.subVal + b.readPriv();
  const fn1: () => number = b.m;
  const fn2: () => number = Base.prototype.m;
  console.log(v1 === b, v2, fn1(), fn2());
}
// Adversarial cases: every one of these reads undefined at runtime and must stay open.
{
  class SetterOnly {
    set x(_: number) {}
  }
  const v1: number = (new SetterOnly() as any).x;
  console.log(v1);
}
{
  class Base2 { get x(): number { return 1; } }
  class Sub2 extends Base2 { set x(_: number) {} }
  const v2: number = (new Sub2() as any).x;
  console.log(v2);
}
{
  const dynKey: string = Math.random() > -1 ? "x" : "y";
  class Base3 { get x(): number { return 1; } }
  class Sub3 extends Base3 { set [dynKey](_: number) {} }
  const ok3: number = new Base3().x;
  const v3: number = new Sub3().x;
  console.log(ok3, v3);
}
{
  class C4 { get g(): number { return 1; } }
  const c4 = new C4();
  delete (C4.prototype as any).g;
  const v4: number = c4.g;
  console.log(v4);
}
{
  class C5 { get g(): number { return 1; } }
  const c5 = new C5();
  Object.setPrototypeOf(c5, {});
  const v5: number = c5.g;
  console.log(v5);
}
{
  class C6 { get g(): number { return 1; } }
  const c6 = new C6();
  Object.defineProperty(c6, "g", { set(_: number) {} });
  const v6: number = c6.g;
  console.log(v6);
}
{
  class C7 { get g(): number { return 1; } }
  const c7 = new C7();
  Object.defineProperty(C7.prototype, "g", { value: undefined });
  const v7: number = c7.g;
  console.log(v7);
}
{
  class Base8 { get x(): number { return 1; } }
  class Sub8 extends Base8 { x!: number; }
  const v8: number = new Sub8().x;
  console.log(v8);
}
{
  class C9 { get maybe(): number | undefined { return Math.random() > 2 ? 1 : undefined; } }
  const v9: number = new C9().maybe as number;
  console.log(v9);
}
