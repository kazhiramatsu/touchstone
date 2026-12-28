// as a library
// Where the type leaves open whether it is a list, `Array.isArray` says so, and what is no list goes into one.
export function many<T>(x: T | T[]): T[] { return Array.isArray(x) ? x : [x]; }
export function each<T>(x: T | T[], f: (y: T) => void): number { const xs = Array.isArray(x) ? x : [x]; xs.forEach((y) => f(y)); return xs.length; }
