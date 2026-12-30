// Filtering non-number keys for an array of numbers must not drop string-key stores into a plain object sharing the same instruction.
const counts = new Uint32Array(8);
const dict: { a: string | number } = { a: "hi" };
export function put(useDict: boolean, k: string | number): void {
  const target: Uint32Array | { a: string | number } = useDict ? dict : counts;
  (target as unknown as Record<string | number, unknown>)[k] = k === 0 ? 1 : { bad: 1 };
}
export function read(): number {
  const s: string = dict.a as string;
  return s.length;
}
