// open: 5:3, 6:30
// Accessors with a dynamically computed name keep constructor assignments from being treated as accessor-free.
let k = "a";
class C {
  b: number;
  set [k](_: number) { const v: number = this.b; console.log(v); }
  constructor() { (this as any).a = 1; this.b = 2; }
}
new C();
