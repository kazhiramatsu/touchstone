// open: 11:16, 12:7, 23:42, 23:42
// Types that name themselves in ever new forms, by other ways than a reference: a type literal in a generic function, tuples.
function twice<T>(n: number) {
  const z: any = n > 0 ? twice<typeof y>(n - 1) : undefined;
  const y: { y2: typeof z; t: T | undefined } = { y2: z, t: undefined };
  return y;
}
type Nest<T> = [T, Nest<[T]> | undefined];
const nest: Nest<number> = [1, [[2], undefined]];
function foo<T>(go: boolean) {
  var z = go ? foo<typeof y>(false) : undefined;
  var y: { y2: typeof z } = { y2: z } as any;
  return y;
}
function bar<T>() {
  var z = bar<typeof y>();
  var y: { y2: typeof z } = { y2: z };
  return y;
}
interface Pair<T, U> { l?: Pair<T[], U> | Other<U, T>; r?: Pair<U, T[]> | Other<T, U[]>; s?: Pair<{ a: T }, { b: U }>; n: number }
interface Other<T, U> { p?: Pair<U[], T>; q?: Other<Pair<T, U>, U>; o?: Pair<Other<T, U>, Other<U, T>>; m: number }
const pair: Pair<number, string> = { n: 1, l: { n: 2 } };
console.log(twice<number>(1).t, nest[0], foo<number>(true).y2 !== undefined, pair.l !== undefined, typeof bar);
