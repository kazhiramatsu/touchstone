// as a library
// The guard is given a property of which the type says nothing, and nothing else in the module looks into one.
interface Row { cell: { width: number; text: string } }
const isRow = (x: any): x is Row => typeof x?.cell?.width === "number" && typeof x.cell.text === "string";
export const given = (o: { data: unknown }): Row | undefined => (isRow(o.data) ? o.data : undefined);
