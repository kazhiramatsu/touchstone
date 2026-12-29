// open: 7:14, 7:22, 7:91, 8:14, 8:21, 8:74, 9:14, 9:21, 9:45, 10:14, 10:24, 10:48, 11:14, 11:20, 12:14, 12:22, 13:14, 13:22, 14:1, 14:1, 14:1, 17:3, 18:3, 19:3
// as a library
// What was found in the elements of a list, or under a property, says nothing of another list, of another property, or of what the module, or code of its
// callers, has put there since.
interface P { p: { a: number } }
const isP = (x: any): x is P => typeof x?.p?.a === "number";
export const other = (xs: unknown[], ys: unknown[]): P[] | undefined => (xs.every(isP) ? (ys as P[]) : undefined);
export const some = (xs: unknown[]): P[] | undefined => (xs.some(isP) ? (xs as P[]) : undefined);
export const rest = (xs: unknown[]): P[] => xs.filter((x) => !isP(x)) as P[];
export const changed = (xs: unknown[]): P[] => xs.filter((x): x is P => isP(x) && (((x as any).p = { a: "s" }), true));
export const put = (o: { data: any }, y: any): P | undefined => { if (!isP(o.data)) return undefined; o.data = y; return o.data; };
export const asked = (o: { data: any }, f: () => void): P | undefined => { if (!isP(o.data)) return undefined; f(); return o.data; };
export const twice = (o: { data: any }, u: { data: any }): P | undefined => (isP(o.data) ? u.data : undefined);
export class Kept {
  data: any = undefined;
  constructor(readonly more: any) {}
  other(): P | undefined { return typeof this.data?.p?.a === "number" ? this.more : undefined; }
  asked(f: () => void): P | undefined { if (typeof this.data?.p?.a !== "number") return undefined; f(); return this.data; }
  put(y: any): P | undefined { if (typeof this.data?.p?.a !== "number") return undefined; this.data = y; return this.data; }
}
