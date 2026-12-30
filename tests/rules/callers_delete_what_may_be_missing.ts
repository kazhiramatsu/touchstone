// open: 5:64, 5:74, 6:61, 6:65, 11:51, 11:57, 11:111
// as a library
// Callers may delete what stands in a dictionary under any name, and what a type says may be missing.
const names: Record<string, string> = { a: "a" }, parts: { a?: string; b: string } = { a: "a", b: "b" }, few: Record<"a" | "b", string> = { a: "a", b: "b" };
export const dictionary = (): Record<string, string> => names, ofNames = (): string => names["a"]!;
export const some = (): { a?: string; b: string } => parts, a = (): string => parts.a!, b = (): string => parts.b;
export const both = (): Record<"a" | "b", string> => few, ofBoth = (): string => few.a + few["b"];
const still: Readonly<Record<string, string>> = { a: "a" };
export const read = (): Readonly<Record<string, string>> => still, ofStill = (): string => still["a"]!;
const there: { a?: string } = { a: "a" };
export const thing = (): { a?: string } => there, has = (x: string | number): string => ("a" in there ? "" : (x as string));

// (nothing stands above this one, whatever is deleted there)
const lists: Record<string, string[]> = Object.create(null);
export const add = (k: string, v: string): void => { (lists[k] ??= []).push(v); }, drop = (k: string): void => { delete lists[k]; }, shown = (): Record<string, string[]> => lists;
