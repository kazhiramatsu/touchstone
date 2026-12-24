// open: 5:18, 6:26
// TypeScript writes another variable for the name inside of the class, which its static blocks find empty.
class A {
  a = 1;
  static { const early: typeof A | null = A; console.log(early); }
  own(): boolean { const late: typeof A | null = A; return late !== null; }
}
const first = new A();
(A as any) = null;
console.log(first.own());
class B { static { const early: typeof B = B; console.log(early.name); } }
console.log(new B() instanceof B);
