// open: 6:27
// A function of the library's that is given nothing gets none of the library's prototypes either.
class A { a = "a"; }
class B { b = "b"; }
const P: any = Object.prototype, o: any = new Object(), d: any = new Date(), c: any = new Intl.Collator(), x: A = new A();
o.kept = new B(); { const y: A = o.kept; console.log(y); }
console.log(P === Object.getPrototypeOf(o), typeof d, typeof c, x);
