// open: 3:7, 4:1, 5:14, 6:14, 6:21, 7:14, 7:21
// as a library
const bytes: Uint8Array & { own?: number } = new Uint8Array(1);
bytes.own = 1;
export const one: { own?: number } = bytes;
export const told = (v: { own?: number }): string => (v instanceof Uint8Array ? v as any : "");
export const view = (v: { own?: number }): string => (ArrayBuffer.isView(v) ? v as any : "");
