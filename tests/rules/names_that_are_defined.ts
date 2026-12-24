// open: 4:11, 6:17, 7:17, 9:31, 11:31
// `Object.create` and `Object.defineProperties` put what they are given under any name that stands there, those too that no text
// spells which is made as the program runs.
class A { a = 1; }
class B { b = 2; }
class Told1 { m(b: B): void { console.log(b instanceof B); } }
class Told2 { m(b: B): void { console.log(b instanceof B); } }
const o1: any = Object.create(A.prototype, { constructor: { value: new Told1() } }), c1: any = o1.constructor;
if (c1 instanceof Told1) c1.m(new A() as any);
const o2: any = Object.defineProperties(new A(), { constructor: { value: new Told2() } }), c2: any = o2.constructor;
if (c2 instanceof Told2) c2.m(new A() as any);
