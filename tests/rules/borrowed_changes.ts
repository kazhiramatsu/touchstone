// open: 6:42, 9:9, 12:16, 12:25, 14:9, 17:7, 18:7, 18:54
// Iteration can run a getter after a test. An index given at birth can be gone by then too.
class A { a = 1; }
class B { b = 2; }
const box: { item: any } = { item: new A() };
const iter = Array.prototype.values.call({ length: 2, get 1() { box.item = new B(); return 0; } });
if (box.item instanceof A) {
  iter.next();
  const later: A = box.item;
  console.log(later);
}
class Tagged { "0" = 1; length = 1; }
function test(o: any) { if (o["0"] !== 1) {
  const after: A = o;
  console.log(after);
} }
const joined: A = Array.prototype.toString.call({ join() { return new B(); } }) as any;
const text: A = Object.prototype.toLocaleString.call({ toString() { return new B(); } }) as any;
const o = new Tagged();
Array.prototype.pop.call(o);
test(o);
console.log(joined, text);
