// open: 6:118, 25:14, 25:21, 25:66, 26:1, 26:1, 26:59
// in part: 9:94
// as a library
// What callers hand over as an array of numbers is one of the library's: its methods give what they give of any, and it is of the kind
// that the type names. (One of Node's `Buffer` is a `Uint8Array` too, and shares its memory where another is copied.)
export const sum = (xs: Uint8Array): number => { let s = 0; for (const x of xs) s += x; const n: number = xs.length, a: number = xs[0]!; return s + n + a + xs.reduce((x, y) => x + y, 0); };
export const tail = (xs: Uint16Array): Uint16Array => xs.subarray(1);
export const twice = (xs: Float64Array): Float64Array => xs.map((x) => 2 * x);
export function first(xs: Uint8Array | number[]): number { return xs instanceof Uint8Array ? xs.indexOf(1) : xs.push(1); }
export function which(xs: Int8Array | Uint8Array | Int32Array): string {
  if (xs instanceof Int8Array) { const a: Int8Array = xs; return `${a.length}`; }
  if (xs instanceof Uint8Array) { const b: Uint8Array = xs; return `${b.byteLength}`; }
  const c: Int32Array = xs; return c.join();
}
export class Reader {
  private readonly data: Uint32Array; private at = 0;
  constructor(data: Uint32Array, private readonly more: () => Uint32Array) { this.data = data; }
  next(): number { return this.data[this.at++] ?? this.more()[0] ?? -1; }
  rest(): Uint32Array { return this.data.slice(this.at); }
  memory(): ArrayBufferLike { return this.more().buffer; }
}
export function view(memory: ArrayBuffer): Uint8Array { const m: ArrayBuffer = memory.slice(1); return new Uint8Array(m); }
export const each = (all: Set<Uint8Array>, named: Map<string, Int16Array>): number => { let n = 0; for (const x of all) n += x.length; for (const [k, x] of named) n += k.length + x.indexOf(1); return n; };
// (a `Buffer` that shares a `SharedArrayBuffer` goes on sharing it. And `x` may be one of Node's)
export const copy = (xs: Uint8Array): Uint8Array<ArrayBuffer> => xs.slice();
export function wrong(xs: Uint8Array): Int8Array { return xs as never; }
