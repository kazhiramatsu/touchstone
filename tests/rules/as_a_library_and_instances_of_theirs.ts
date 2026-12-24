// open: 4:39, 5:46, 6:64
// as a library
export class A { x = 1; } export class B { y = 1; }
export function f(a: A): void { const b: B = a as any; console.log(b); } 
export function g(a: { k: A }): void { const b: B = a.k as any; console.log(b); }
export function h(as: A[]): void { for (const a of as) { const b: B = a as any; console.log(b); } }
