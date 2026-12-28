// open: 5:14, 5:21, 5:55
// as a library
// And what they hand over as a function may be `String`.
export function mark(x: (() => void) & { tag?: string }): void { (x as any).foo = 1; }
export const read = (): string | undefined => { const s: string | undefined = (String as any).foo; return s; };
