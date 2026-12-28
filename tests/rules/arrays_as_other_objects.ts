// open: 8:14, 8:28, 8:61, 8:102, 9:14, 9:26, 9:71, 9:128, 10:14, 10:26, 10:71, 10:117, 11:14, 11:27, 11:74, 11:111
// as a library
// An array and a function are objects too: of what they have by themselves only an array's length is told.
const size = (o: { length: number }): number => o.length, itself = <T extends {}>(o: T): T => o;
export const list = (o: string[]): number => size(o), pair = (o: [string, number]): number => size(o);
export const lists = (o: string[]): string[] => itself(o), pairs = (o: [string, number]): [string, number] => itself(o), called = (o: () => void): () => void => itself(o);
export const nothing = (o: () => void): unknown => { const x: {} = o; return x; };
export const wrongLength = (o: string[]): string => { const x: { length: string } = o as any; return x.length; };
export const wrongName = (o: string[]): string | undefined => { const x: { length: number; other?: string } = o as any; return x.other; };
export const wrongKeys = (o: string[]): string | undefined => { const x: { [k: string]: string } = o as any; return x["length"]; };
export const ofFunction = (o: () => void): string | undefined => { const x: { a?: string } = o as any; return x.a; };
