// open: 8:14, 8:22, 8:36, 9:14, 9:23, 9:37
/// <reference types="node" />
// as a library
// What has been put on the stream is there, whatever is declared of it.
const out: any = process.stdout, err: any = process.stderr;
out.columns = "wide";
for (const k of ["columns", "rows"]) err[k] = "high";
export const width = (): number => process.stdout.columns;
export const height = (): number => process.stderr.rows;
console.log(width(), height());
