// in part: 5:129, 8:48
// as a library
// `kept as T`: whoever calls the function knows what T is, and nobody sees here that it is one. So it is asked no more than what T extends, and that is said. (Not where TypeScript sees it.)
let saved: string | number = "a";
export function store<T extends string | number>(x: T, f: (x: T) => number): number { const before = saved; saved = x; return f(before as T); }
const all = new Map<string, unknown>();
export function put<T>(k: string, x: T): void { all.set(k, x); }
export function take<T>(k: string): T { return all.get(k) as T; }
export function none<T>(): T[] { return [] as T[]; }
export function same<T>(x: T): T { return (x as unknown) as T; }
