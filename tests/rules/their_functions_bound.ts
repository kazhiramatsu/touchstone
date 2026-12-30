// open: 8:1, 8:1, 8:65, 9:158, 11:27, 11:77
// as a library
// `call`, `apply` and `bind` of a function that a caller hands over do what they do for every function: its type says what comes of it, and
// what it is handed they use as the type says.
class A { a = 1; }
export function bound(f: (this: void, x: A, n: number) => A): A { const g = f.bind(undefined, new A()); const x: A = g(1); const y: A = f.call(undefined, x, 1); const z: A = f.apply(undefined, [y, 2]); return z; }
export function method(o: { get(n: number): A }): () => A { return o.get.bind(o, 1); }
export function wrong(f: (n: number) => number): string { const s: string = f.call(undefined, 1) as any; return s; }
export function cb(f: (g: (n: number) => void) => void): void { f.call(undefined, (n) => { const m: number = n; void m; }); f.bind(undefined, (n) => { const m: string = n as any; void m; })(); }
export const optional = (f: (...args: [string, number?]) => void): void => { f("a"); f("a", 1); };
export const other = (f: (...args: [string, number?]) => void): void => { f(1 as any); };
