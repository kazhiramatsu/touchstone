// open: 4:3, 4:28, 7:3, 8:3
// Prototype replacement can place an unrelated class's accessor above an instance before its constructor runs.
class Other {
  set a(_: number) { const v: number = (this as any).b; console.log(v); }
}
class Base {
  declare a: number;
  b: number;
  constructor() {
    this.a = 1;
    this.b = 2;
  }
}
Object.setPrototypeOf(Base.prototype, Other.prototype);
new Base();
console.log(new Other());
