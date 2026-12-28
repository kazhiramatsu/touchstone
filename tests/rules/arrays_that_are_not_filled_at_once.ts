// open: 4:7, 4:24, 4:24, 5:7, 5:24, 5:24, 6:35, 6:65, 7:7, 7:25, 7:25, 8:26, 8:26, 8:52, 8:80, 9:7, 9:24, 10:7
// With more arguments `fill` may leave holes, and an array that has a name may be seen before.
export {};
const some: number[] = new Array<number>(3).fill(0, 1);
const none: number[] = new Array<number>(3).fill(...[0, 1]);
const seen: any[] = new Array(3), before: number[] = [...seen], after: number[] = seen.fill(1);
const other: number[] = new Array<number>(3).concat(1);
class Kept { constructor(readonly xs: number[]) {} fill(x: number): number[] { this.xs[0] = x; return this.xs; } }
const kept: number[] = new Kept(new Array(3)).fill(1);
const read: number[] = (new Array(3) as any).fill;
console.log(some, none, before, after, other, kept, read);
