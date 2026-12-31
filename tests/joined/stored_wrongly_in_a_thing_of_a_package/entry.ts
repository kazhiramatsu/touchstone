// open: 6:60, 8:78, 12:61
// as a library
// What the program stores in a field of a package's class is asked where it is stored, and what of that is wrong is told there: other
// things of the class have what the class says until then.
import { Shelf, Box, Tag } from "shelf";
export const named = (s: Shelf, label?: string): void => { s.label = label!; };
export const label = (s: Shelf): string => s.label;
export const given = (b: Box<string>, one: string | null): void => { b.one = one as string; };
export const one = (b: Box<string>): string => b.one;
export const made = (): string => { const s = new Shelf(1); s.label = "a"; return s.label; };
class Mine extends Tag { }
export const tagged = (): number => { const t = new Mine(); t.text = 5 as any; return 1; };
