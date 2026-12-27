// open: 5:11, 6:11, 8:7, 9:32, 10:7, 10:42, 11:5
// in part: 7:20
// The array comes from outside. The array given to concat can have a string made by a class, or things of the program's: what
// it gives has all of them.
class A { a = 0; }
class B { b = "b"; }
const match: any = new FormData().getAll("x");
const x: A = match.concat([new B().b])[1];
console.log(x, match.concat(...[[1], [2]]));
const y: A = match.concat([new B()])[1], z: A = match.concat(new B())[1], whole: any = match.concat(new A(), [new A()]);
let w: A = new A(); for (const v of whole) w = v;
console.log(y, z, w, whole.length);
