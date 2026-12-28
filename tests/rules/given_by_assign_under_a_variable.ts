// open: 4:127, 5:108, 6:94, 7:101, 8:154
// What `Object.assign` puts into an object that the program writes out changes what stands under any name.
const k = ["s"].join(""), from = (): any => ({ s: undefined }), more: any = {}; more[["s"].join("")] = undefined;
{ const o: Record<string, number | undefined> = { s: 1 }; if (o[k] !== undefined) { Object.assign(o, { s: undefined }); const n: number = o[k]; console.log(n); } }
{ const o: Record<string, number | undefined> = { s: 1 }, z = o; o[k] = 1; Object.assign(z, from()); const n: number = o[k]; console.log(n); }
{ const o: { s?: number } = { s: 1 }; if (o.s !== undefined) { Object.assign(o, more); const n: number = o.s; console.log(n); } }
{ const o: { s?: number } = { s: 1 }; if (o.s !== undefined) { Object.assign(o, ...[from()]); const n: number = o.s; console.log(n); } }
{ const o: { a: { s?: number } } = { a: { s: 1 } }, put = (x: object): void => { Object.assign(x, from()); }; if (o.a.s !== undefined) { put(o.a); const n: number = o.a.s; console.log(n); } }
export {};
