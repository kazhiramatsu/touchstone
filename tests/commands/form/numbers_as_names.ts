export function named(x: unknown): Record<string, unknown> { if (typeof x !== "object" || x === null) throw new Error("none"); return x as Record<string, unknown>; }
export const bytes = (): Uint8Array => new Uint8Array(3);
export const first = (xs: Uint8Array): number => xs[0] ?? 0;
