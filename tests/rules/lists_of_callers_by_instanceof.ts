// as a library
export function joined(x: string | string[]): string { return x instanceof Array ? x.join("") : x; }
export function size(x: unknown): number { return x instanceof Array ? x.length : 0; }
export function called(x: number | (() => number)): number { return x instanceof Function ? x() : x + 1; }
export function first(x: Date | Date[]): number { return x instanceof Array ? x.map((d) => d.getTime()).length : x.getTime(); }
export function kind(x: unknown): string { return x instanceof Object ? "object" : typeof x; }
export function flat(xs: unknown[]): unknown[] { const out: unknown[] = []; for (const x of xs) if (x instanceof Array) out.push(...flat(x)); else out.push(x); return out; }
