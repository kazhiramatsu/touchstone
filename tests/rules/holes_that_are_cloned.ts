// open: 3:7, 3:52, 3:57, 3:68
const c: number[] = [1]; c[3] = 2;
const f: number[] = structuredClone(c); for (const x of f) { const y: number = x; console.log(typeof y); }
