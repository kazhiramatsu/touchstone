// open: 4:61, 5:50
// What a view stands on has a class of the library's that this program names nowhere, and a clone of it has the same one.
export {};
const u = new Uint8Array(2), b = structuredClone(u.buffer), o = structuredClone({ of: u.buffer, n: 1 });
console.log(b.byteLength, b.slice(1).byteLength, o.n);
const { buffer } = new Float64Array(1);
console.log(structuredClone(buffer).byteLength);
const n: number = (structuredClone(new TextEncoder().encode("x")["buffer"]) as any).byteLength;
console.log(n);
