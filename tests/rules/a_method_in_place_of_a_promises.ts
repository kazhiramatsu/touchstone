// open: 3:1, 3:1
// as a library
export function later(): Promise<string> { const p = Promise.resolve("a"); (p as any).then = (f: any) => f(5); return p; }
