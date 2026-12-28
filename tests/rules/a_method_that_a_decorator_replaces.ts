// open: 5:1, 7:15, 7:70
// What a method does is what its decorator has given for it, where the program does nothing else to the prototypes of its classes.
const lost = (...xs: any[]): any => xs[0];
const given: { k: number | string } = { k: 1 }; class Sets { @((_v: any, _c: any): any => () => { given.k = "s"; }) m(): void { } }
function h1(o: { k: number | string }, a: Sets): number { if (typeof o.k !== "number") return 0; a.m(); return o.k; }
h1(given, new Sets());
class Below { b: number; constructor() { this.b = 1; this.m(); const x: number = this.b; lost(x); } @((_v: any, _c: any): any => function (this: any) { this.b = undefined; }) m(): void { } } new Below();
export {};
// Node's own translation does otherwise: it does not know decorators.
