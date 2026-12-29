// open: 4:9, 4:23
// Every method of an array of numbers asks for each up to the length that there was in the beginning, and the program may have made the buffer smaller meanwhile.
const u = new Uint8Array(new ArrayBuffer(4, { maxByteLength: 8 }));
u.find((x) => { const n: number = x; u.buffer.resize(1); return n > 5; });
export {};
