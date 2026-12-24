// open: 5:5, 6:5, 9:25, 9:73, 15:5, 16:33
// Accessors added by Object.defineProperty or computed constant names prevent born from assuming no setter runs.
{
  class Base1 {
    declare a1: number;
    b1: number;
    constructor() { this.a1 = 1; this.b1 = 2; }
  }
  Object.defineProperty(Base1.prototype, "a1", { set(_: number) { const v1: number = this.b1; console.log(v1); } });
  new Base1();
}
{
  const k2 = "a2";
  class C2 {
    b2: number;
    set [k2](_: number) { const v2: number = this.b2; console.log(v2); }
    constructor() { (this as any).a2 = 1; this.b2 = 2; }
  }
  new C2();
}
