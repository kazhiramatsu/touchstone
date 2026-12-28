// open: 4:1, 4:1
// as a library
// Of a `toString` of theirs that is handed something nobody knows what it does with that.
export function text(o: { a: string }, f: () => void): string { return (o as any).toString(f); }
