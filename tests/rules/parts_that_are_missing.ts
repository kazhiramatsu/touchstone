// open: 3:11, 3:35, 5:5, 5:16, 5:24
const a: number[] = [1];
const [p, q]: number[] = a; const x: number = q!; console.log(typeof x, p);
const [r, ...s] = a; for (const v of s) { const y: number = v; console.log(typeof y); } console.log(r);
let z: number; [, z] = a as [number, number]; console.log(typeof z);
