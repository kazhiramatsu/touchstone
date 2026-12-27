// open: 3:11, 4:11, 5:7, 6:1, 6:61, 8:17, 10:7, 10:15
// `console.dir` is told to hand the thing to what the thing has for that under a symbol of Node's.
class A { a = 1; }
class B { b = 2; }
const three: { a: A; [k: symbol]: unknown } = { a: new A() };
three[Symbol.for("nodejs.util.inspect.custom")] = function (this: { a: any }): string { this.a = new B(); return "three"; };
console.dir(three);
const a2: any = three.a;
console.dir(three, { customInspect: true });
const a3: A = three.a;
console.log(a2, a3);
