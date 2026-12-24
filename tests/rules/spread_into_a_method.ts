// open: 4:11, 5:14, 5:16, 6:68, 7:64, 7:72
// What is spread into a method of the library's that has gone out, as what it is given one by one has.
class A { a = 1; }
class B { b = 2; }
class Told { m(x: A): void { console.log(x); } }
const some: any[] = [new Told()]; console.log("text".localeCompare(...(some as [any])));
const there: any = process.release; if (there instanceof Told) there.m(new B() as any);
