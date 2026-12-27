export const word = "w";
export function make(this: { word: string }, tag: string): string { return this.word + tag; }
