// as a library
// Each `if` and each `?:` leaves open which of two a part is, and says of the thing that it is one of these: ten of them do not make a thousand ways.
interface Parts { a?: { n: number; s: string } | undefined; b?: { n: number; s: string } | undefined; c?: { n: number; s: string } | undefined; d?: { n: number; s: string } | undefined; e?: { n: number; s: string } | undefined; }
function isParts(x: any): x is Parts {
  if (typeof x !== "object" || x === null) return false;
  if (x.a !== undefined) { if (typeof x.a?.n !== "number") return false; if (typeof x.a.s !== "string") return false; }
  if (x.b !== undefined) { if (typeof x.b?.n !== "number") return false; if (typeof x.b.s !== "string") return false; }
  if (x.c !== undefined) { if (typeof x.c?.n !== "number") return false; if (typeof x.c.s !== "string") return false; }
  if (x.d !== undefined) { if (typeof x.d?.n !== "number") return false; if (typeof x.d.s !== "string") return false; }
  if (x.e !== undefined) { if (typeof x.e?.n !== "number") return false; if (typeof x.e.s !== "string") return false; }
  return true;
}
export const parts = (x: unknown): Parts | undefined => (isParts(x) ? x : undefined);
interface Named { of: { s: string }; a?: { n: number } | undefined; b?: { n: number } | undefined; c?: { n: number } | undefined; d?: { n: number } | undefined; e?: { n: number } | undefined; }
const isNamed = (x: any): x is Named => typeof x === "object" && x !== null
  && (x.a === undefined ? typeof x.of?.s === "string" : typeof x.a?.n === "number" && typeof x.of?.s === "string")
  && (x.b === undefined ? typeof x.of?.s === "string" : typeof x.b?.n === "number" && typeof x.of?.s === "string")
  && (x.c === undefined ? typeof x.of?.s === "string" : typeof x.c?.n === "number" && typeof x.of?.s === "string")
  && (x.d === undefined ? typeof x.of?.s === "string" : typeof x.d?.n === "number" && typeof x.of?.s === "string")
  && (x.e === undefined ? typeof x.of?.s === "string" : typeof x.e?.n === "number" && typeof x.of?.s === "string");
export const named = (x: unknown): Named | undefined => (isNamed(x) ? x : undefined);
interface Numbers { a?: number | undefined; b?: number | undefined; c?: number | undefined; d?: number | undefined; e?: number | undefined; f?: number | undefined; g?: number | undefined; h?: number | undefined; i?: number | undefined; j?: number | undefined; }
function isNumbers(x: any): x is Numbers {
  if (typeof x !== "object" || x === null) return false;
  if (x.a !== undefined && typeof x.a !== "number") return false;
  if (x.b !== undefined && typeof x.b !== "number") return false;
  if (x.c !== undefined && typeof x.c !== "number") return false;
  if (x.d !== undefined && typeof x.d !== "number") return false;
  if (x.e !== undefined && typeof x.e !== "number") return false;
  if (x.f !== undefined && typeof x.f !== "number") return false;
  if (x.g !== undefined && typeof x.g !== "number") return false;
  if (x.h !== undefined && typeof x.h !== "number") return false;
  if (x.i !== undefined && typeof x.i !== "number") return false;
  if (x.j !== undefined && typeof x.j !== "number") return false;
  return true;
}
export const numbers = (x: unknown): Numbers | undefined => (isNumbers(x) ? x : undefined);
