// open: 9:1, 9:1, 10:1, 10:1
// as a library
// Two types that are written out and have in them what stands under the names of a type parameter are not one, though TypeScript names nothing that stands there.
const lent: any = { x: {} }, other: any = { x: {} };
export class Lender<K extends string> {
  numbers(): { x: Record<K, number> } { return lent; }
  texts(): { x: Record<K, string> } { return other; }
}
export function ofLent(k: string): number { return lent.x[k]; }
export function ofOther(k: string): number { return other.x[k]; }
