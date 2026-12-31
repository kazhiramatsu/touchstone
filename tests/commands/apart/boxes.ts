// What a class of another module has is known by what TypeScript says of it, and so is what a function there gives that does not write it.
import names, { Box, pair, same } from "./box.ts";
const box = new Box(3, "three");
export default (n: number): number => names.length + n;
export const size = (): number => box.size + box.twice + box.keep(2).x;
export const note = (of: Box): string => of.note;
export const first = (): number => pair(1, "a")[0] + same(2) + (same<number>)(3);
