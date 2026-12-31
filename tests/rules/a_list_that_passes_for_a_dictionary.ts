// open: 4:7, 5:14, 6:14, 6:22, 6:36, 6:36
// as a library
// What TypeScript lets pass for a dictionary of anything a list is as well, and they may change it.
const names: string[] = ["a"];
export const any: string[] | { [k: string]: any } = names;
export const first = (): string => names.join("");
