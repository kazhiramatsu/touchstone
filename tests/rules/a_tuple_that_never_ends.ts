// A type that has another of its kind in it each time, by a tuple: nobody writes that out to its end.
export {};
type Nest<T> = [T, Nest<[T]> | undefined];
const first = <T>(x: T): Nest<T> => [x, undefined];
function wide(): number {
  type Wide<T> = [T, Wide<[T]> | undefined, Wide<T[]> | undefined, Wide<{ a: T }> | undefined];
  const g = <T>(x: T): Wide<T> => [x, undefined, undefined, undefined];
  return g(1)[0];
}
const n: number = first(1)[0];
console.log(n, wide());
