// open: 5:14, 5:21, 5:22, 5:43
// as a library
// The message of an error goes over, and nothing else that the program has put there.
export interface Coded extends Error { code: number }
export const code = (e: Coded): number => structuredClone(e).code;

if (code(Object.assign(new Error("a"), { code: 1 })) !== undefined) throw new Error("not so");
