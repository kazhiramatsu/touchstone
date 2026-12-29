/// <reference types="node" />
export {};
const length = (x: string | Uint8Array): number => (ArrayBuffer.isView(x) ? x.byteLength : x.length);
const view = (x: ArrayBuffer | DataView): DataView => (ArrayBuffer.isView(x) ? x : new DataView(x));
const known = (x: unknown): number => (ArrayBuffer.isView(x) ? x.byteLength : 0);
const text = (x: string | Buffer): string => (Buffer.isBuffer(x) ? x.toString("hex") : x);
// (a `Uint8Array` is no `Buffer`)
const apart: any = new Uint8Array(1), none: string = Buffer.isBuffer(apart) ? apart : "";
// (nor is memory a view)
const memory: any = new ArrayBuffer(1), no: string = ArrayBuffer.isView(memory) ? memory : "";
console.log(length("ab"), length(new Uint8Array(2)), view(new ArrayBuffer(1)).byteLength, view(new DataView(new ArrayBuffer(3))).byteLength);
console.log(known(new Float32Array(1)), known(1), text("a"), text(Buffer.from("a")), typeof none, typeof no);
