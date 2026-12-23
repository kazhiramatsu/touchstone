// open: 5:71
// What the program puts above something from outside is there for whoever has that, an object like one that JSON gives too.
class A { a = 1; }
class B { b = 2; }
const above: any = { k: new B() }, there: any = Object.create(above), x: A = there.k;
console.log(x);
