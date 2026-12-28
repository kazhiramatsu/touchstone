// open: 7:14, 7:23, 8:14, 8:23, 9:14, 9:22
// as a library
// What callers hand over has what its type says, and nothing says that it has what the program's own objects have.
const copy = <T extends object>(o: T): T => ({ ...o });
export const mine: number = copy({ size: 1, name: "x" }).size;
export const typed = (o: { size: number }): number => copy(o).size;
export const others = (o: { size: number }): string => (copy(o) as any).name;
export const theirs = (o: object): number => (copy(o) as any).size;
export const maybe = (o: { size?: number }): number => copy(o).size!;
