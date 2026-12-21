// open: 5:18, 5:28, 11:7
// Even in a cycle an element has its own method. Its answer too may have a method.
class A { a = 0; }
class B {
  toLocaleString(first: A, second: A): any {
    console.log(first, second);
    return new class { toString() { return "word"; } }();
  }
}
const xs: any[] = [[[new B()]]]; xs.push(xs);
const result: A = (xs as any).toLocaleString(new B(), new B());
console.log(result, [1, null, [2, undefined]].toLocaleString());
