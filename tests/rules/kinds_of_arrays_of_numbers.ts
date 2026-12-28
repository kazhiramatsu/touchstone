// open: 9:23, 13:7, 13:41, 13:73, 13:105, 13:122, 13:143, 13:164, 13:201, 14:7, 14:55, 14:89, 14:127, 14:172, 16:114, 16:163
/// <reference types="node" />
// Which kind of array of numbers it is, its type says: what makes one of another keeps to its kind, but for what makes a `Uint8Array` of Node's
// `Buffer`, which is one itself.
const any = (x: any): any => x;
const a: Uint8Array = new Uint8Array(3), b: Uint8Array = Buffer.from("x"), c: Buffer = Buffer.alloc(2), d: Uint8Array = a.subarray(1), e: Buffer = c.subarray(1), f: Uint8Array = c.toReversed();
const g: Buffer = c.slice(1) as Buffer, h: Buffer = c.map((x) => x + 1) as Buffer, i: Buffer = c.filter((x) => x > 1) as Buffer, j: Buffer = c.fill(1).reverse().sort().copyWithin(0, 1);
const k: Float64Array = Float64Array.from([1, 2]), l: Float64Array = k.map((x) => x + 1), m: Int8Array = Int8Array.of(1), n: Uint16Array = structuredClone(new Uint16Array(3)), o: Uint8Array = new TextEncoder().encode("a");
const p: Uint8Array = structuredClone(c), q: Uint8Array = c.with(0, 1), r: Uint8Array = c.toSorted(), s: Uint8Array = new Uint8Array(c), t: Uint8Array | Uint16Array = any(1) ? n : a;
// (and what a function gives of the kind that it was handed)
const half = (x: Uint8Array | Uint16Array): Uint8Array | Uint16Array => x.slice(1), u: Uint8Array | Uint16Array = half(a), v: Uint8Array | Uint16Array = half(n);
// (these are another)
const w1: Buffer = any(c.toReversed()), w2: Buffer = any(c.with(0, 1)), w3: Buffer = any(c.toSorted()), w4: Buffer = any(structuredClone(c)), w5: Buffer = any(a), w6: Buffer = any(new Uint8Array(c)), w7: Int8Array = any(a);
const w8: Uint8Array = any(new Uint8ClampedArray(1)), w9: Uint16Array = half(a) as any, w10: Uint8Array = any(k.subarray(0)), w11: Float32Array = any(Float64Array.of(1)), w12: Int8Array = any([1]);
// (and where the lowering does not know that it is one)
const slice = (x: any): any => x.slice(0, 1), anew = (x: any): any => x.toReversed(), z1: Uint8Array = slice(a), z2: Buffer = slice(a), z3: Uint8Array = anew(a), z4: Buffer = anew(c), z5: Buffer = slice(c);
console.log(b, d, e, f, g, h, i, j, l, m, o, p, q, r, s, t, u, v, w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11, w12, z1, z2, z3, z4, z5);
