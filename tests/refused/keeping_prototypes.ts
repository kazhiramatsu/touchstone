// no rule: 4:16, 5:2, 6:13, 7:1, 8:1
// A change to either prototype may be seen even at a property that the program never gave its own value.
class A { a = 1; }
const p: any = BigInt.prototype; p[0] = 1;
(Array.prototype as any)[1] = new A();
Object.seal(Array.prototype);
new Proxy(A.prototype, {});
new Proxy(Math, {});
