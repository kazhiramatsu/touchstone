// open: 7:11, 9:31
// Such a getter gives another thing the next time all the same, also where the prototype runs it for itself.
class A { a = 1; }
class B { b = 1; }
let first = true;
const a = new A(), b = new B();
class T { get v(): any { if (first) { first = false; return a; } return b; } }
const p: any = T.prototype;
if (p.v instanceof A) { const x: A | undefined = p.v; console.log(x); }
