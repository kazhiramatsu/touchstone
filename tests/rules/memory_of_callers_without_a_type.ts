// as a library
/// <reference types="node" />
// in part: 7:52, 7:62, 7:76, 12:22, 12:53, 12:68, 13:24, 13:96
export const bytes = (x: unknown): Uint8Array => {
  if (x instanceof Uint8Array) return x;
  if (x instanceof ArrayBuffer) return new Uint8Array(x);
  if (ArrayBuffer.isView(x)) return new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
  return new Uint8Array(0);
};
export const first = (x: unknown): number => (x instanceof Float32Array ? x[0] ?? 0 : 0);
export const hex = (x: unknown): string => (Buffer.isBuffer(x) ? x.toString("hex") : x instanceof Buffer ? x.toString() : "");
export const size = (x: ArrayBufferView): number => x.byteLength + x.byteOffset;
export const source = (x: { a: number } | ArrayBufferView): number => (ArrayBuffer.isView(x) ? x.byteLength : x.a);
export const own = (x: { a: number } | Uint8Array): number => (x instanceof Uint8Array ? x.length : x.a);
export const big = (x: BigInt64Array): number => x.length;
export const wait = async (f: () => unknown): Promise<string> => { const r = f(); if (r instanceof Promise) { await r; return "later"; } return "now"; };
export const both = (x: unknown): void => { if (x instanceof Promise) x.then(() => 1, () => 2); };
export const bigger = (x: string | BigInt64Array): number => (x instanceof BigInt64Array ? x.byteLength : x.length);
export const local = (x: unknown): number => { const v = [x][0]; return v instanceof Float32Array ? v[0] ?? 0 : 0; };
