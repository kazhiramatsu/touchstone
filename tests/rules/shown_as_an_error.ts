// open: 10:9, 16:9, 23:9
// What inherits from an error `console.log` takes for one: it asks for the texts of its name and its message, for which nobody
// has asked since it was made.
class A { a = 1; }
class B { b = 2; }
const error: any = new Error("x"); error.stack = "Error: x";
{
  let given: any = new A();
  console.log({ __proto__: error, name: { toString() { given = new B(); return "text"; } } });
  const a: A = given; console.log(a instanceof A);
}
{
  let given: any = new A();
  const o: any = { __proto__: error, message: { toString() { given = new B(); return "text"; } }, stack: undefined };
  console.log(o);
  const a: A = given; console.log(a instanceof A);
}
{
  let given: any = new A();
  class C { name: any = { toString() { given = new B(); return "text"; } }; }
  const c = new C(); Object.setPrototypeOf(C.prototype, error);
  console.log(c);
  const a: A = given; console.log(a instanceof A);
}
{
  // (a stack that is no text is shown, and not asked for one)
  let given: any = new A();
  console.log({ __proto__: error, stack: { toString() { given = new B(); return "text"; }, own: new A() } });
  const a: A = given; console.log(a instanceof A);
}
