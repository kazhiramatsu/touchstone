// open: 3:84
// as a library
export function on(f: (n: number) => string): void { const s: string = f(1); const t: number = f(2) as any; console.log(s, t); }
