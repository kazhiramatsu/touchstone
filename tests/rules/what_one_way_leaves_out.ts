// What a way through a test has not run is not taken for something that it may have changed, where another way that knows more has run it.
export {};
class A { kind = "a"; }
let n = 0;
const c = (): boolean => ++n % 2 === 0, a = (): A => new A();
function f(x: any): void {
  let y: any = a();
  const g = (): void => { y = y === undefined ? y : a(); };
  if ((y = a())) {
    if (c() ? y !== undefined && (y = a())?.kind !== "b" : x === undefined) return;
    const q: A = y;
    console.log(q);
    return;
    y = undefined;
  }
  g();
}
f(1);
