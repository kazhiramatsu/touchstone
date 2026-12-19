// open: 6:5, 6:27, 6:50
// A constructor and a field's initializer see the variables of the call in which the class that has written them was
// evaluated. That is another call than the one around the class below, where that extends a class of the first call.
class A { a: string = "a"; }
class B { b: string = "b"; }
let first: A | undefined, second: A | undefined, third: A | undefined, calls: number = 0;      // wrong, all three
function outer(v: any, take: any, run: any): void {
  class Base { f: any = (first = v); constructor() { second = v; } m(): void { third = v; } }
  take((C: any): void => { (Base as any) = C; });
  function implicit(): void { class Below extends Base { } new Below(); }
  function explicit(): void { class Below extends Base { constructor() { super(); this.m(); } } new Below(); }
  if (calls++ === 0) outer(new A(), (use: any): any => use(Base), (f: any): any => f());
  run(implicit); run(explicit);
}
outer(new B(), (): any => undefined, (): any => undefined);
console.log(typeof first, typeof second, typeof third);
