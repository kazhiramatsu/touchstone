// open: 4:1, 4:1
// as a library
// What the program puts on an error before it is asked whether it is one is there afterwards, by whatever class it is asked for.
export function before(e: unknown): string { (e as any).message = 5; if (e instanceof Error) return e.message; return ""; }
