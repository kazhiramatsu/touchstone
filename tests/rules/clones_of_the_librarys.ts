// open: 4:59, 4:71
// as a library
// (Only callers hand these over: what the program makes itself is cloned by what it is.) A clone of one of the library's things has not what has been put on it.
export function dated(x: Date & { b: 1 }): string { const n: number = structuredClone(x).b; return String(n); }
export const only = (x: Date): number => structuredClone(x).getTime();
