// open: 7:44
// as a library
// A module that has something from a package is one that calls a library, and is asked for what those are: to take nothing out of what the package has.
import { counts, each, late, maybe, names, rows, some } from "shelf";
export const last = (): string | undefined => names.pop();
export const cut = (): void => { names.length = 0; };
export const hole = (i: number): void => { delete names[i]; };
export const lost = (name: string): void => { delete counts[name]; };
export const handed = (): void => { each((all) => { all.shift(); }); };
export const first = (all: { [name: string]: string[] }): void => { all["a"] = names; all["a"]?.splice(0, 1); };
export const row = (): bigint | undefined => rows[0]?.pop();
// (what the type says may be missing, one may take, and what is one's own)
export const may = (): void => { delete some.b; maybe().pop(); };
export const own = (): string | undefined => { const mine = [...names], by: { [name: string]: number } = { ...counts }; delete by["a"]; return mine.pop(); };
export const sorted = (): string[] => names.sort();
// (nor is what callers hand over the package's, by a type of which it has nothing)
export const theirs = (xs: boolean[]): boolean | undefined => (late(xs) ? xs.pop() : undefined);
