// open: 7:9
// first: 7:9
// Whoever asks a function for all that it has gets its `prototype`, too.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; }
function made(): void { } made.own = new B() as any;
const all: any = Object.getOwnPropertyDescriptors(made);
{ const x: A = all.own.value; console.log(x); }
