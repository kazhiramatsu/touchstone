// open: 6:9, 7:45
// Whoever asks a function for all that it has gets its `prototype`, too.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; }
function made(this: any): void { this.k = 1; } made.own = new B() as any;
const all: any = Object.getOwnPropertyDescriptors(made);
{ const x: A = all.own.value; console.log(x); }
all.prototype.value.more = new D(); { const x: C = all.prototype.value.more; console.log(x); }
