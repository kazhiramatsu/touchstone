// Two values stored under a non-number key on an array of numbers share the same test: both reasons must be kept and shown.
const counts = new Uint32Array(8);
export function put(k: string | number, which: number): void {
  (counts as unknown as Record<string | number, unknown>)[k] = which === 0 ? 1 : which === 1 ? { v: 1 } : [1];
}
export function twice(x: number): number { return x * 2; }
