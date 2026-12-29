// as a library
// A text that stands for an object keeps to what the type says of it.
export const size = (s: { length: number }): number => s.length + 1;
export const longest = <T extends { length: number }>(a: T, b: T): T => (a.length > b.length ? a : b);
export const text = (s: { toString(): string }): string => `${s}` + s.toString() + String(s);
export const first = (s: { at(i: number): string | undefined }): string => s.at(0) ?? "";
export function all(s: Iterable<string>): string[] { const out: string[] = []; for (const x of s) out.push(x); return out; }
export const keys = (s: {}): string[] => Object.keys(s);
export class Label { constructor(private readonly of: { toString(): string }) {} text(): string { return this.of.toString(); } }
export function hand(g: (x: { length: number }) => void): void { g("abc"); g([1]); }
