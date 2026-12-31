// open: 9:14, 9:22, 9:78, 10:14, 10:22, 10:57, 11:14, 11:22, 11:102, 12:14, 12:24, 12:121, 15:14, 15:23, 15:100, 19:14, 19:22, 19:92
// as a library
// `const [, x] = xs` takes out of a list what `xs[1]` would, where a test of its length says that there is one.
export const second = (xs: string[]): string => { if (xs.length > 1) { const [, s] = xs; return s!; } return ""; };
export const both = (xs: readonly bigint[]): bigint => { if (xs.length < 2) return 0n; const [a, b] = xs; return a! + b!; };
export const kept = (o: { xs: readonly boolean[] }): boolean => { if (o.xs.length !== 0) { const [a] = o.xs; return a!; } return false; };
export const made = (n: number): RegExp => { const xs: RegExp[] = []; for (let i = 0; i < n; i++) xs.push(/a/); if (xs.length > 0) { const [a, ...more] = xs; return more[0] ?? a!; } return /b/; };
// (one more than has been asked for, one that nobody has asked for, and lists that may have become shorter)
export const third = (xs: Date[]): Date => { if (xs.length > 1) { const [, , s] = xs; return s!; } return new Date(0); };
export const first = (xs: symbol[]): symbol => { const [a] = xs; return a!; };
export const after = (xs: Error[]): Error => { if (xs.length > 0) { const [a] = xs; xs.pop(); const [b] = xs; return xs.length > 5 ? a! : b!; } return new Error("a"); };
export const between = (xs: Set<string>[], g: () => Set<string>): Set<string> => { if (xs.length > 1) { const [a = g(), b] = xs; a.clear(); return b!; } return new Set(); };
const ours: Map<string, string>[] = [new Map()];
export const less = (): void => { ours.pop(); };
export const called = (g: () => void): Map<string, string> => { if (ours.length > 0) { g(); const [a] = ours; return a!; } return new Map(); };
export const before = (g: () => void): Map<string, string> => { if (ours.length > 0) { const [a] = ours; g(); return a!; } return new Map(); };
// (each time that it is asked for its list it may give another)
class Lists { #n = 0; get all(): string[] { return this.#n++ % 2 ? [] : ["a"]; } }
export const given = (): string => { const l = new Lists(); if (l.all.length > 0) { const [a] = l.all; return a!; } return ""; };
