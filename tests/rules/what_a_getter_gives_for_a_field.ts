// open: 4:7, 5:20, 5:32
let n = 0;
const g: any = { get a() { return n++ ? "s" : 1; } };
const o: { a: number } = g;
console.log(typeof o.a, typeof o.a);
