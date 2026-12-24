// open: 8:7
// (what gives its parts one after another a response may keep, and calls it when the body is read)
class A { a = 1; }
class B { b = 2; }
let asked: any = new A();
const parts: any = { async *[Symbol.asyncIterator](): any { asked = new B(); yield new Uint8Array([65]); } };
console.log(await new Response(parts).text());
const x: A = asked;
// in part: 7:19
