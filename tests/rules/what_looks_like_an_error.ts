// open: 4:1, 4:1
// as a library
// (an object with a `name` and a `message` is an `Error` to TypeScript)
export function looks(e: Error): string { return e instanceof Error ? e.message : e as any; }
