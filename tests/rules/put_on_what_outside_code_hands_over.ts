// open: 5:11, 7:7
// What a function of the program's does when only code from outside calls it counts as well: this one puts something on what it is
// given there.
class A { a = 1; }
class B { b = 2; }
Buffer.from({ valueOf(more: any): any { if (more) more.held = new B(); return "text"; } } as any);
const x: A = (Array.prototype.push as any).held;
console.log(x);
