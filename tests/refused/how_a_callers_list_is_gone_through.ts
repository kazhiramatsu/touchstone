// no rule: 3:42
// as a library
export function f(a: string[]): string { (a as any)[Symbol.iterator] = () => [5].values(); for (const x of a) return x; return ""; }
