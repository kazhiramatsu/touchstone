// open: 3:11, 5:1, 5:3, 5:37, 5:50, 6:42, 7:7, 7:35, 8:13
// `xs["0"](...)` calls the element, with the array for its `this`.
class A { a = "a"; }
let self: any;
[(x: A): void => console.log(String(x.a))]["0"]!({} as unknown as A);
const calls: any = [function (this: any, x: A): any { self = this; return x; }];
const y: A = calls["0"](new A()), of: A = self;
console.log(y.a, of === calls);
