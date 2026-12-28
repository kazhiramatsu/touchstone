// open: 4:55, 5:67, 6:48, 7:34, 8:22, 8:56
// in part: 5:9, 5:19, 8:22
// What the program puts in its place is none of the library's, nor what stands under its name in something else.
let { max } = Math; max = (() => "s") as any; { const n: number = max(1, 2); console.log(n); }
{ const { max } = { max: () => "s" } as any as typeof Math; const n: number = max(1, 2); console.log(n); }
{ const { min = (): any => "s" } = Math; const n: string = min(1, 2) as any; console.log(n); }
{ const { env } = process; const n: string = env.SURELY_NOT_THERE as any; console.log(n); }
{ const Range: any = RangeError.prototype.constructor, n: string = new Range("r"); console.log(typeof n); }
