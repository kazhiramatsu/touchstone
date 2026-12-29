// open: 4:16, 4:30
// Every method of an array of numbers asks for each up to the length that there was in the beginning, and the program may have given the bytes to another buffer meanwhile.
const u = new Uint8Array(4), v = new Uint8Array(4), xs = ["a", "b"];
u.reduce((sum, x) => { const n: number = x; if (u.length) u.buffer.transfer(); return sum + n; }, 0);
xs.forEach((x) => { const s: string = x; xs.pop(); if (v.length) v.buffer.transfer(); s.at(0); });
export {};
