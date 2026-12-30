// open: 8:10, 13:10
// as a library
// What comes of a function with type parameters is told by the call. That it runs what it is handed is so all the same: between the test and what is read then too.
let name: string | undefined = "a", size: number | undefined = 1;
export function each(xs: number[], of: <T>(xs: T[], f: (x: T) => void) => void): number {
  if (name === undefined) return 0;
  of(xs, () => { name = undefined; });
  return name.length;
}
export function sized(u: { with<T>(x: T, f: () => T): void }): string {
  if (size === undefined) return "";
  u.with(undefined, () => size = undefined);
  return size.toFixed();
}
