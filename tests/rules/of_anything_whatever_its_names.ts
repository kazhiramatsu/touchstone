// as a library
// `Record<string, unknown>` says nothing of an object but that it is one: whatever stands in it is unknown anyway.
export const anything = (o: object, k: string): unknown => (o as Record<string, unknown>)[k];
export const day = (d: Date): Record<string, unknown> => d as unknown as Record<string, unknown>;
export const list = (xs: string[]): { [k: string]: any } => xs as unknown as Record<string, unknown>;
export const pair = (xs: [string, number]): object => xs as unknown as { [k: string]: unknown; length: number };
export const call = (f: () => void): unknown => (f as unknown as Record<string, unknown>)["name"];
interface Named { a: string; b?: number; c?: Named }
export const named = (o: Named): { [k: string]: unknown; a: string } => o as unknown as { [k: string]: unknown; a: string };
export function equal(a: unknown, b: unknown): boolean {
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return a === b;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>, ks = Object.keys(x);
  return ks.length === Object.keys(y).length && ks.every((k) => k in y && equal(x[k], y[k]));
}
