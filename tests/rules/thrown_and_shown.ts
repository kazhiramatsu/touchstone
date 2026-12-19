// open: 5:51, 5:49
// What is thrown may be caught by nobody, and whoever reports it then may ask for its text (Node does outside an ES
// module). So its `toString` counts as called; that of an object which is only made does not.
class A { a: string = "a"; }
class Oops { toString(): string { return String(((this as unknown as A)).a); } }
class Quiet { toString(): string { return String(((this as unknown as A)).a); } }
try { throw new Oops(); } catch { console.log("caught"); }
console.log(new Quiet() !== undefined);
