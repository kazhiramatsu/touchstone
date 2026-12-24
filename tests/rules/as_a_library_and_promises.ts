// open: 3:71, 4:72, 4:99
// as a library
export async function a(x: string): Promise<void> { await null; const n: number = x as any; console.log(n); }
export function* g(x: string): Generator<number, void, string> { const r: string = yield 1; const n: number = r as any; console.log(n, x); }
