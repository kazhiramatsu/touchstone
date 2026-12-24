const a: any = 5;
const it: Iterable<number> = a;
const p: PromiseLike<number> = a;
console.log(typeof it, typeof p);
// in part: 2:7, 3:7
