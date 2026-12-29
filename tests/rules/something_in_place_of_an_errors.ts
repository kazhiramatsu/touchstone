// open: 3:1, 3:1, 3:1
// as a library
export function put(k: string): Error { const e = new Error("a"); (e as any)[k] = 5; return e; }
