// Nobody sees the holes of `Array(n)` where `fill` puts something under every number at once.
export {};
const zeros: number[] = new Array<number>(3).fill(0), texts: string[] = Array(2).fill("x"), cast: string[] = (Array(2) as string[]).fill("y");
const grid: number[][] = new Array(3).fill(null).map(() => new Array(3).fill(0));
const of = <T>(n: number, x: T): T[] => new Array<T>(n).fill(x);
const names: string[] = of(2, "a"), flags: boolean[] = of(1, true), one: number[] = new Array("x" as any).fill(1);
console.log(zeros, texts, cast, grid, names, flags, one);
