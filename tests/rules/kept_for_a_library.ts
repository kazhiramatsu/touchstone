// open: 6:14, 7:63
// as a library
// What the library keeps where it can be found again comes back to a module that others call as to any program.
class A { a = "a"; }
const t: any = setTimeout(() => { }, 1, new A());
clearTimeout(t);
export function f(x: any): void { if (x instanceof A) { const y: 1 = x as any; void y; } }
