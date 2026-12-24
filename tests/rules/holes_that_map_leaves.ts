// open: 5:12, 5:17, 5:17, 5:25, 5:43, 6:32, 6:42, 7:12, 7:18, 7:24, 8:12, 9:12, 9:18, 9:24, 9:30
// A hole is a hole after `map` as well, an iterator may find nothing, and a spread may give fewer than a function takes.
class A { a = 1; }
const xs: number[] = [1]; xs.length = 4;
for (const v of xs.map((x) => 1)) { const n: number = v; void n; }
const it = [new A()].values(), none: A = it.find((x) => x.a === 5) as A; console.log(typeof none);
const f = (a: A, b: A, c: A): void => { console.log(typeof a, typeof b, typeof c); };
setTimeout(...([f, 0, new A(), new A()] as [any, number, ...any[]]));
const g = (a: A, b: A, c: A, d: A): void => { console.log(typeof a, typeof b, typeof c, typeof d); };
process.nextTick(...([g, new A(), new A()] as [any, ...any[]]));
