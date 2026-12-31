// open: 5:1, 5:14, 8:14, 9:14, 10:14, 17:14, 17:20, 17:44, 17:66, 17:74
// in part: 10:14, 10:21
// as a library
// A hole that the module leaves in a list of its own is undefined for whoever is given the list, and they may hand that on.
export const given = (n: number): string[] => { const xs: string[] = ["a"]; xs[n] = "b"; return xs; };
export const kept = (o: { list: readonly string[] }, n: number): void => { const xs: string[] = ["a"]; xs[n] = "b"; o.list = xs; };
export const told = (f: (xs: string[]) => void, n: number): void => { const xs: string[] = ["a"]; xs.length = n; f(xs); };
export const without = (): number[] => { const xs: number[] = [1, 2]; delete xs[0]; return xs; };
export const more = (n: number): [string, ...string[]] => { const xs: [string, ...string[]] = ["a"]; xs[n] = "b"; return xs; };
export const like = (n: number): ArrayLike<bigint> => { const xs: bigint[] = [1n]; xs[n] = 2n; return xs; };
// (and what they have been given here has none, or its type says so, or it is not the list that they are given, or it is undefined
//  that has been put there, or they leave them there themselves)
export const maybe = (n: number): (symbol | undefined)[] => { const xs: (symbol | undefined)[] = [Symbol()]; xs[n] = Symbol(); return xs; };
export const long = (n: number): number => { const xs: string[] = ["a"]; xs[n] = "b"; return xs.length; };
export const within = (): Date[] => { const xs = [new Date(0), new Date(1)]; xs.reverse(); xs.pop(); for (let i = 0; i < xs.length; i++) xs[i] = new Date(i); return xs; };
export const bytes = (n: number): Uint8Array => { const xs = new Uint8Array(4); xs[n] = 1; return xs; };
export const put = (): RegExp[] => { const xs: RegExp[] = [/a/]; xs.push(undefined!); return xs; };
export const names = (): { [k: string]: { of: number } } => [{ of: 1 }] as any;
export const size = (xs: string[]): number => { let n = 0; for (const x of xs) n += x.length; return n; };
