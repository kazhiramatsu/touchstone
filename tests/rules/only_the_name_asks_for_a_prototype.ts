// open: 7:7
// (one line and nothing else says that a function here has a `prototype`: another way of asking would hide it)
class A { a = 1; }
class B { b = 2; }
function f(): void { }
f.prototype.k = new A();
const x: B = f.prototype.k;
console.log(x);
