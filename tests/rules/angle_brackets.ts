// open: 8:7, 15:7
// `<T>x` is `x as T`: a cast is asked about, changes no value, and what is tested, assigned or called through it is what
// stands in it.
class A { a: string = "a"; m(): unknown { return this; } }
class B { b: string = "b"; }
let x: any = new A();
if ((<any>x) instanceof A) void (<A>x);                  // tested through the cast
void (<A>x);                                             // (a `B` comes below, and the rules keep no order)
if (x instanceof A) {
  void (<A>x);
  (<any>x) = new B();
  if ((<any>x) instanceof A) void (<A>x);
}
const o: any = { m: A.name, f(this: unknown): unknown { return this; } };
void (<A>x); console.log((<any>o.f)() === o, (<() => unknown>(<any>o).f)() === o, <any>"%s", 1);
