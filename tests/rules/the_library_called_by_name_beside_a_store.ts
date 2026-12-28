// as a library
// The program puts something on an object of a caller's, which is no function: `String` has nothing of that.
export function mark(x: { foo?: number }, xs: string[]): void { x.foo = 1; xs.push("a"); }
export const some = (xs: string[]): string[] => xs.filter(Boolean), texts = (xs: number[]): string[] => xs.map(String), numbers = (xs: string[]): number[] => xs.map(Number);
export const read = (): string | undefined => { const s: string | undefined = (String as any).foo; return s; };
