// open: 4:14, 4:29, 5:7, 6:30, 7:44, 8:7, 9:30
// `~x` of an object whose `valueOf` gives a bigint is a bigint; of one that gives a number a number.
class A { a = 1; }
function use(x: A) { return x.a; }
const o = { valueOf() { return 1n; } };
const r: number | bigint = ~(o as unknown as number);
if (typeof r === "bigint") console.log(use(r as unknown as A));
const p = { valueOf() { return 1; } };
const s: number | bigint = ~(p as unknown as number);
if (typeof s === "number") console.log(s);
