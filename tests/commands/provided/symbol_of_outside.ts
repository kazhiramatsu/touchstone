// "the library's symbol iterator" cannot be separated from any external object with an `.iterator` property: no conditional answer is given.
export function f(x: { readonly iterator: number }, raw: unknown, which: number): number {
  const obj: { readonly iterator?: unknown } = which === 0 ? { iterator: "ok" } : which === 1 ? x : (typeof raw === "object" && raw !== null ? raw : { iterator: "ok" });
  const v = obj.iterator;
  if (v === undefined) return 0;
  const s: string = v as string;
  return s.length;
}
