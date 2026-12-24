// open: 6:49, 11:3, 12:3, 12:3, 12:36, 14:35, 14:71, 14:107
// Whether a method belongs to the class or to its instances does not depend on how its name is written, nor does what `this` and
// `super` are in it.
class A { a = 1; }
class B { b = 2; }
class Up { static of(): any { return new A(); } of(): any { return new B(); } }
const name = (k: string): string => [k].join("");
class Down extends Up {
  c = 3;
  static [name("one")](): any { return super.of(); }
  [name("other")](): any { return super.of(); }
  [name("own")](): number { return this.c; }
}
const x: A = (Down as any).one(), y: B = (new Down() as any).other(), z: A = (new Down() as any).other(), n: number = (new Down() as any).own.call(new B());
console.log(x, y, z, n);
