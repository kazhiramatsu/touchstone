// as a library
// The same is found of what stands in a list, of what `every`, `filter` and `find` ask of each of its elements, and of what a property holds of which the
// type of the object, or of `this`, tells nothing.
interface Row { cell: { width: number; text: string } }
const isRow = (x: any): x is Row => typeof x?.cell?.width === "number" && typeof x.cell.text === "string";
export const rows = (xs: unknown[]): Row[] | undefined => (xs.every(isRow) ? xs : undefined);
export const only = (xs: unknown[]): Row[] => xs.filter(isRow);
export const first = (xs: unknown[]): number => { const x = xs.find(isRow); return x ? x.cell.width : 0; };
export function next(xs: unknown[]): Row | undefined { for (const x of xs) if (isRow(x)) return x; return undefined; }
export const under = (m: Map<string, unknown>): Row | undefined => { const x = m.get("a"); return isRow(x) ? x : undefined; };
export const given = (o: { data: unknown }): Row | undefined => (isRow(o.data) ? o.data : undefined);
export function width(o: { of: { data: unknown } }): number { if (!isRow(o.of.data)) return 0; const { cell } = o.of.data; return cell.width; }
export class Kept {
  private data: any = undefined;
  set(x: any): void { this.data = x; }
  get(): Row | undefined { return typeof this.data?.cell?.width === "number" && typeof this.data.cell.text === "string" ? this.data : undefined; }
}
export const read = (s: string): number => { const v: unknown = JSON.parse(s); return Array.isArray(v) ? v.filter(isRow).reduce((n, x) => n + x.cell.width, 0) : 0; };
// (a list in a list, two names down)
interface Table { of: { rows: Row[] } }
const isTable = (x: any): x is Table => Array.isArray(x?.of?.rows) && x.of.rows.every(isRow);
export const table = (x: unknown): Table | undefined => (isTable(x) ? x : undefined);
// (a list whose elements are told by its type stays what it is where it is read out of another)
export const inner = (xs: Row[][]): number => { let n = 0; for (const x of xs) for (const y of x) n += y.cell.width; return n; };
export const lists = (m: Map<string, Row[]>): number => (m.get("a") ?? []).reduce((n, x) => n + x.cell.width, 0);
