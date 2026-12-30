// as a library
// The one is handed a T, the other the list: what callers do with a list they do not do with what comes to the first.
const own = { items: 1 };
export class List<T> {
  items: T[] = [];
  one(f: (x: T) => any): void { f(own as any); }
  other(f: (x: T | List<T>) => any): void { f(this); }
}
export const items = (): number => own.items;
