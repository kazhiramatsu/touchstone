// open: 4:7, 6:14, 6:21, 6:109, 8:7, 10:14, 10:21, 10:26, 10:121
// as a library
// What the module has put into an array of numbers callers get there: `parent` is such a name, and `reverse()` gives the array itself.
const own: string[] = ["a"], numbers = new Uint8Array(1);
(numbers as any).parent = own;
export const look = (at: (k: { parent?: unknown[] } | Uint8Array) => void): string => { at(numbers); return own[0] ?? ""; };

const other: string[] = ["b"], more = new Uint8Array(1);
(more as any).parent = other;
export const turn = (at: (k: { reverse(): { parent?: unknown[] } } | Uint8Array) => void): string => { at(more); return other[0] ?? ""; };
