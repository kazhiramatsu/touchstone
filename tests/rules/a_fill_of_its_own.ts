// open: 5:29, 6:50
// first: 5:29, 6:50
// What has a method `fill` of its own is no list, and what that gives is told where it is called: `List(3).fill(0)` is a list, `List(3)` is none.
const List = (n: number) => ({ fill: (x: number): number[] => [n, x] });
const ys = List(3).fill(0), y: number = ys[2];
const zs = [1, 2, 3].fill(0, 1), wrong: string = "a" as unknown as string[] as unknown as string;
console.log(ys.length, y === undefined, zs.length, wrong);
export {};
