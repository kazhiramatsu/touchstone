// open: 8:38
// as a library
// The same for `this` and for all the rest that a function is given.
class Of<T> { constructor(readonly f: (this: T, x: string) => void) {} }
export function of(f: (this: { n: number }, x: string) => void): void { const g = new Of(f); void g; }
function all(f: (...xs: any[]) => void): void { f(1, 2); }
export function two(f: (x: number, y: number) => void): void { all(f); }
export function other(f: (x: number, y: string) => void): void { all(f); }
