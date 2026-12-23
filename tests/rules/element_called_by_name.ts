// open: 6:3, 6:37, 6:50, 7:42, 8:7, 8:36
// `xs["0"](...)` calls the element, with the array for its `this`: whoever calls it by a name that nobody knows does the same.
class A { a = "a"; }
class B { b = "b"; }
let self: any;
[(x: A): void => console.log(String(x.a))]["0"]!({} as unknown as A);
const calls: any = [function (this: any, x: A): any { self = this; return x; }], zero: string = ["0"].join("");
const y: A = calls[zero](new B()), of: A = self;
console.log(y, of === calls);
