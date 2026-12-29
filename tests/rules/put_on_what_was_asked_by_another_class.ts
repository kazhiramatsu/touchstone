// open: 4:1, 4:1
// as a library
// in part: 4:124
export function f(e: unknown): string { if (e instanceof TypeError) (e as any).message = 5; if (e instanceof Error) return e.message; return ""; }
