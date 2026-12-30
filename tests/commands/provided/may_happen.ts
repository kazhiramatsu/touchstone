// A key that may be a text has no rule on an array of numbers, when what is stored there is an object: the rest is told as long as it is a number.
const counts = new Uint32Array(8);
export function put(k: string | number, v: number): void { (counts as unknown as Record<string | number, unknown>)[k] = v > 3 ? v : { v }; }
export function twice(x: number): number { return x * 2; }
export function wrong(x: number): string { return x as unknown as string; }
