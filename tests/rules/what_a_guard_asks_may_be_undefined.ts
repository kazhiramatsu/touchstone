// open: 6:18, 6:19
// as a library
// `{ value: T }` is there with undefined in it too, for T may be undefined; not so where it extends something.
export function open<T>(is: (x: unknown) => x is { value: T }, on: boolean): number {
  const x: unknown = on ? { value: undefined } : { value: "ok" };
  return is(x) ? ((x as { value: unknown }).value as string).length : 0;
}
export function bound<T extends string>(is: (x: unknown) => x is { value: T }, on: boolean): number {
  const x: unknown = on ? { value: undefined } : { value: "ok" };
  return is(x) ? ((x as { value: unknown }).value as string).length : 0;
}
