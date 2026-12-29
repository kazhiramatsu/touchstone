// open: 5:14, 5:21, 6:14, 6:21
// as a library
// What the module gives out by a type that tells nothing of bytes may come back by that type, and is asked for what it is there.
export const one: { readonly own?: unknown } = new Uint8Array(1) as {};
export const told = (v: { readonly own?: unknown }): string => (v instanceof Uint8Array ? v as any : "");
export const view = (v: { readonly own?: unknown }): string => (ArrayBuffer.isView(v) ? v as any : "");
export const others = (v: { readonly own?: unknown }): string => (v instanceof Float32Array || v instanceof DataView || v instanceof Date || Array.isArray(v) ? v as any : "");
