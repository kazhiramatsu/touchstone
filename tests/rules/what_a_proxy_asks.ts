// open: 3:11, 10:7, 10:20, 10:33, 10:48, 10:62
// Every question that is put to a proxy its handler may answer: whose instance it is, what it has, what it is as a text.
class A { a = 1; }
class B { b = 2; }
let one: any = new A(), two: any = new A(), three: any = new A(), four: any = new A(), five: any = new A();
const of = (handler: any): any => new Proxy({ x: 1 } as any, handler);
if (of({ getPrototypeOf() { one = new B(); return A.prototype; } }) instanceof A) console.log("an A");
console.log("x" in of({ has() { two = new B(); return false; } }), Object.keys(of({ ownKeys() { three = new B(); return ["x"]; } })), delete of({ deleteProperty() { four = new B(); return true; } }).x);
console.log(`${of({ get(_: any, k: any) { five = new B(); return k === Symbol.toPrimitive ? () => "text" : undefined; } })}`);
const x1: A = one, x2: A = two, x3: A = three, x4: A = four, x5: A = five;
console.log(x1, x2, x3, x4, x5);
