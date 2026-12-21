// open: 6:7
// A match is an array from outside. The array given to concat can have a string made by a class.
class A { a = 0; }
class B { b = "b"; }
const match: any = /a/.exec("a");
const x: A = match.concat([new B().b])[1];
console.log(x, match.concat(...[[1], [2]]));
