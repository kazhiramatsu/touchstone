export class A { a = 1; }
export class B { b = 2; }
export const box: { v: A | B } = { v: new A() };
if (!(box.v instanceof A)) throw new Error("not A");
