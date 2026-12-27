// open: 10:16, 10:58, 12:15
// Of bigints comes a bigint, and of a bigint and a number nothing: that throws.
class Box { constructor(readonly n: bigint) { } times(k: bigint): bigint { return this.n * k; } }
const size = (x: bigint): bigint => (x < 0n ? -x : x), sum = (xs: readonly bigint[]): bigint => { let s = 0n; for (const x of xs) s += x; return s; };
const joined = (x: bigint, y: bigint): bigint => (x & 6n) | (y ^ 1n), text = (x: bigint): string => "n" + x;
console.log(size(-4n), new Box(3n).times(5n), sum([1n, 2n]), joined(7n, 2n), text(1n));
const o = { flags: 1n }; o.flags |= 4n; const flags: bigint = o.flags; let n = 3n; const before: bigint = n++; console.log(flags, before, n);
const mixed = (x: bigint, y: any): bigint => { try { return x * y; } catch { return 0n; } }, both = (x: bigint, y: any): bigint => { try { return x & y; } catch { return 1n; } };
console.log(mixed(2n, 3), mixed(2n, 4n), both(6n, 3), both(6n, 3n));
const either = (x: any, y: any): bigint => x - y, bits = (x: any, y: any): bigint => x | y;
console.log(either(3n, 1n), either(3, 1), bits(1n, 2n), bits(1, 2));
const added = (x: any, y: any): bigint => x + y; console.log(added(1n, 2n), added(1, 2));
