// open: 4:12, 4:26
// Every method of an array of numbers asks for each up to the length that there was in the beginning, and the program may have handed the bytes over meanwhile.
const u = new Uint8Array(4);
u.forEach((x) => { const n: number = x; if (u.length) structuredClone(u.buffer, { transfer: [u.buffer] }); void n; });
export {};
