// no rule: 5:43, 6:52
// as a library
// All instances of the class find what is put there, by whatever type they come: nothing says so of a class that is not the program's.
type Maker = { new (): { push(): number }; prototype: { push(): number } };
export function push(C: Maker): number { (C.prototype as any).push = 5; return new C().push(); }
export function named(C: Maker, k: string): void { (C as any)[k].push = 5; }
