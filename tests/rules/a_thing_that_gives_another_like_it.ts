// open:
// as a library
// A method that gives another thing like the one that it is called on: callers may go on for ever with that, and never get one of another type.
export class Kept<T> {
  constructor(readonly value: T) {}
  again(): Kept<T> { return new Kept(this.value); }
}
export const some = (n: number): Kept<number> => new Kept(n);
export const named = (s: string): Kept<string> => new Kept(s);
console.log(some(1).again().again().again().again().value + 1, named("a").again().again().again().again().value.length);
