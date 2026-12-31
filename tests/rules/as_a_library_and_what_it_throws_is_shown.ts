// open: 4:37, 4:65, 4:77
// as a library
// Whoever catches it may ask what is thrown for its stack and its message, whatever it is, and so does Node where nobody does.
class Own { n: number | string = 1; get stack(): string { const s: string = this.n as string; return s; } }
export const fails = (k: string): void => { if (k === "own") throw new Own(); };
// nobody calls: 4:41
