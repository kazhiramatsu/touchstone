// open: 5:14, 5:22, 6:14, 6:21, 7:14, 7:20, 8:14, 8:23, 9:14, 9:21, 10:14, 10:21, 11:14, 11:20, 12:14, 12:21, 13:14, 13:22
// as a library
/// <reference types="node" />
// in part: 6:22, 7:21
export const float = (x: unknown): string => (x instanceof Float32Array ? x as any : "");
export const view = (x: ArrayBufferView): string => (x instanceof DataView ? x as any : "");
export const big = (x: ArrayBufferView): string => (x instanceof BigInt64Array ? x as any : "");
export const buffer = (x: Uint8Array): string => (Buffer.isBuffer(x) ? x as any : "");
export const rest = (x: Uint8Array): string => (Buffer.isBuffer(x) ? "" : x as any);
export const said = (x: { byteLength: number }): string => (x instanceof Uint8Array ? x as any : "");
export const any = (x: { byteLength: number }): string => (ArrayBuffer.isView(x) ? x as any : "");
export const each = (x: { BYTES_PER_ELEMENT: number }): string => (ArrayBuffer.isView(x) ? x as any : "");
export const other = (x: BigInt64Array): string => (x instanceof BigUint64Array ? "" : x as any);
