export function magnitude(x: bigint): bigint { return x < 0n ? -x : x; }
export const scaled = (x: bigint, by = 2n): bigint => x * by;
export class Sum { private all = 0n; add(x: bigint): this { this.all += x; return this; } get value(): bigint { return this.all; } set value(v: bigint) { this.all = v; } }
export function apart(xs: readonly bigint[], ...more: bigint[]): number { return xs.length + more.length; }
export function last(x: bigint): bigint { x = JSON.parse("1"); return x; }
export function never(x: string): string { return x; }
