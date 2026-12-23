// open: 5:26, 5:61, 6:31
// What a generator gives inherits from an object that the generator's function has, and is none such itself.
class A { a = 1; }
function* gives(): any { yield 1; }
const it: any = gives(), x1: A = Object.getPrototypeOf(it), x2: A = it;
console.log(typeof x1, typeof x2.a);
