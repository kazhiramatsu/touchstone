export const a = 999;
export class A { a = 1; }
function use(x: A) { return x.a; }
export function f() {
  class C {
    [String(use(this as unknown as A))] = 1;
  }
  return new C();
}
