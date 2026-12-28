// open: 5:1, 5:122, 6:1, 6:1, 6:96, 6:108, 7:1, 7:1, 7:21, 7:111, 7:123
// as a library
// Who only says that it is another array, or another promise, is not believed.
const isNumber = (x: unknown): x is Promise<number> => true, isBytes = (x: unknown): x is Uint8Array => true;
export async function promise(o: { p: Promise<string> | Promise<number> }): Promise<number> { if (isNumber(o.p)) { const n: number = await o.p; return n; } return 0; }
export function memory(o: { p: Uint8Array | ArrayBuffer }): number { if (isBytes(o.p)) { const n: number = o.p.length; return n; } return 0; }
export function put(o: { p: Uint8Array }): string { const x: { p: Uint8Array | string } = o; x.p = "s"; const s: string = o.p as any; return s; }
