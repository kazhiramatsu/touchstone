// open: 14:97, 14:123, 15:97, 15:122
// as a library
// Callers do with something whose interface extends one of the library's what they do with that: go through it, or let `using` end it.
let ended: string | undefined = "a", gone: string | undefined = "b";
export interface Ends extends Disposable { readonly tag: number }
export interface Lists<T> extends Iterable<T> { readonly tag: number }
class Both implements Ends, Lists<number> {
  readonly tag = 1;
  [Symbol.dispose](): void { ended = undefined; }
  *[Symbol.iterator](): Generator<number, undefined> { gone = undefined; yield 1; return undefined; }
}
export const ends = (): Ends => new Both();
export const lists = (): Lists<number> => new Both();
export function afterEnd(f: () => void): number { if (ended === undefined) return 0; f(); const s: string = ended; return s.length; }
export function afterList(f: () => void): number { if (gone === undefined) return 0; f(); const s: string = gone; return s.length; }
