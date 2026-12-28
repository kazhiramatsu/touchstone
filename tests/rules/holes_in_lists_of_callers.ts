// open: 6:14, 6:21, 6:86, 7:14, 7:23, 7:96, 8:14, 8:23, 8:99
// as a library
// A list that a caller hands over has no hole but where the program has left one.
export const texts = (xs: unknown[]): string[] => xs.map((x) => String(x));
export const some = (xs: readonly (number | undefined)[]): number[] => xs.map((x) => x ?? 0).slice(1).map((x) => x + 1);
export const gone = (xs: (number | undefined)[]): number[] => { delete xs[0]; return xs.map(() => 1); };
export const behind = (o: { xs: (string | undefined)[] }): number[] => { o.xs[5] = "x"; return o.xs.map(() => 1); };
export const longer = (o: { ys: (boolean | undefined)[] }): number[] => { o.ys.length = 5; return o.ys.map(() => 1); };
