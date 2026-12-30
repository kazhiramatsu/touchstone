// open: 4:1, 4:1
// as a library
// What a guard of a caller's says yes to is the same thing under another type: what is stored in it stands in the first as well.
export function changed(x: unknown, is: (x: unknown) => x is { a: unknown; b: number }): string {
  if (typeof x !== "object" || x === null || !("a" in x) || typeof x.a !== "string") return "";
  const y: unknown = x;
  if (is(y)) y.a = 5;
  return x.a;
}
