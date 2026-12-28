// open: 4:11, 5:42, 5:82, 5:110, 6:13
// as a library
// Where a module exports nothing that could be called, code from outside that runs in it has nothing of it to call.
class A { a = "a"; } let self: any;
const calls: any = [function (this: any, x: A): any { self = this; return x; }], y: A = calls["0"](new A()), of: A = self;
console.log(y.a, of === calls);
export const one: number = 1;
