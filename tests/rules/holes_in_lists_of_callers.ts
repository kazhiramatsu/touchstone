// open: 5:14, 5:14, 5:22, 5:51, 6:14, 7:14, 7:21, 7:86, 8:14, 8:23, 8:96, 9:14, 9:23, 9:99
// as a library
// A list that a caller hands over has no hole but where the program has left one.
// (Nobody knows here that an element which is made a text does not call `longer` meanwhile, and that one may cut the list. What `some` gives has the holes that `gone` has left.)
export const texts = (xs: unknown[]): string[] => xs.map((x) => String(x));
export const some = (xs: readonly (number | undefined)[]): number[] => xs.map((x) => x ?? 0).slice(1).map((x) => x + 1);
export const gone = (xs: (number | undefined)[]): number[] => { delete xs[0]; return xs.map(() => 1); };
export const behind = (o: { xs: (string | undefined)[] }): number[] => { o.xs[5] = "x"; return o.xs.map(() => 1); };
export const longer = (o: { ys: (boolean | undefined)[] }): number[] => { o.ys.length = 5; return o.ys.map(() => 1); };
