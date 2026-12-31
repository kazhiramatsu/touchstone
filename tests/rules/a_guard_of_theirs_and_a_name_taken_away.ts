// open: 4:1, 4:1, 10:1, 10:1
// as a library
// What a guard of a caller's says yes to is the same thing under another type: what is taken away from it, or put there by no type, is so in the first as well.
export function without(x: unknown, is: (x: unknown) => x is { a: unknown; b: number }): string {
  if (typeof x !== "object" || x === null || !("a" in x) || typeof x.a !== "string") return "";
  const y: unknown = x;
  if (is(y)) delete (y as any).a;
  return x.a;
}
export function another(x: unknown, is: (x: unknown) => x is Map<string, number>): string {
  if (typeof x !== "object" || x === null || !("c" in x) || typeof x.c !== "string") return "";
  const y: unknown = x;
  if (is(y)) (y as any).c = 5;
  return x.c;
}
