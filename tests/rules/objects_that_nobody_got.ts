// open: 
// (who throws in his constructor leaves an object that lacks something, and nobody ever sees it)
class A { a = 1; }
class B { x: A; constructor(n: number) { if (n > 0) throw new Error("no"); this.x = new A(); } }
try { new B(1); } catch { }
console.log(new B(0).x);
