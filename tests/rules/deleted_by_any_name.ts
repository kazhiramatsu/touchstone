// open: 8:30
// What is deleted by a name that is worked out may be any function of the library's: none is there for sure afterwards.
class A { a = 1; }
class B { b = 2; }
const M: any = Math;
delete M[["tr", "unc"].join("")];
const trunc: any = Math.trunc, o: any = { tag: undefined, v: new B() };
if (o.tag === trunc) { const x: A = o.v; console.log(x); }
