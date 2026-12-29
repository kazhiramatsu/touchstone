// open: 6:14, 6:18, 6:56
// as a library
// The guard puts something else there itself before it says yes.
type Titled = { title: string };
function changed(x: any): x is Titled { if (typeof x?.title !== "string") return false; for (const n of [1, 2]) x.title = n; return true; }
export const e = (x: unknown): string => (changed(x) ? x.title : "");
