// open: 6:5, 7:31, 13:43, 15:5, 22:5, 23:5, 26:56, 30:43, 32:17, 32:36, 38:5, 39:5, 39:5, 43:58, 48:5, 49:5, 53:5, 54:5, 54:5, 58:11, 59:84, 59:112, 59:125, 68:5, 73:9, 78:5, 79:5, 82:56, 86:17
// Accessors on a class itself, its ancestors, its descendants (including expression `extends` with multiple bases),
// parameter properties hitting an ancestor setter, and deleted born fields keep fields from being falsely proved.
{
  class Own1 {
    b1: number;
    set a1(_: number) { const v1: number = this.b1; console.log(v1); }
    constructor() { this.a1 = 1; this.b1 = 2; }
  }
  new Own1();
}
{
  class Base2 { set a2(_: number) { const v2: number = (this as Sub2).b2; console.log(v2); } }
  class Sub2 extends Base2 {
    b2: number;
    constructor() { super(); this.a2 = 1; this.b2 = 2; }
  }
  new Sub2();
}
{
  class Base3 {
    declare a3: number;
    b3: number;
    constructor() { this.a3 = 1; this.b3 = 2; }
  }
  class Sub3 extends Base3 { set a3(_: number) { const v3: number = this.b3; console.log(v3); } }
  new Sub3();
}
{
  class Base4 { set a4(_: number) { const v4: number = (this as Sub4).b4; console.log(v4); } }
  class Sub4 extends Base4 {
    constructor(public a4: number, public b4: number) { super(); }
  }
  new Sub4(1, 2);
}
{
  class Base5 {
    declare a5: number;
    b5: number;
    constructor() { this.a5 = 1; this.b5 = 2; }
  }
  function getB5() { return Base5; }
  class Sub5 extends getB5() { set a5(_: number) { const v5: number = this.b5; console.log(v5); } }
  new Sub5();
}
{
  class Base6a {
    declare a6: number;
    b6: number;
    constructor() { this.a6 = 1; this.b6 = 2; }
  }
  class Base6b {
    declare a6: number;
    b6: number;
    constructor() { this.a6 = 1; this.b6 = 2; }
  }
  function mk6(first: boolean): Base6a | Base6b {
    const P = first ? Base6a : Base6b;
    class Sub6 extends P { set a6(_: number) { if (this instanceof Base6b) { const v6: number = this.b6; const w6: number = ({ ...this }).b6; console.log(v6, w6); } } }
    return new Sub6();
  }
  mk6(true);
  mk6(false);
}
{
  class Other7 { get a7(): number { return 1; } }
  class C7 {
    a7: number;
    constructor() { this.a7 = 2; }
  }
  const c7 = new C7();
  delete (c7 as any).a7;
  const v7: number = c7.a7;
  console.log(v7, new Other7().a7);
}
{
  class Base8 {
    declare a8: number;
    b8: number;
    constructor(flag: boolean) { if (flag) { this.a8 = 1; } this.b8 = 2; }
  }
  class Sub8 extends Base8 { set a8(_: number) { const v8: number = this.b8; console.log(v8); } }
  new Sub8(true);
}
{
  class Base9 { a9: number = 1; }
  class Sub9 extends Base9 { get a9(): number { return 2; } }
  const b9 = new Base9();
  delete (b9 as any).a9;
  console.log(b9.a9, new Sub9().a9);
}
