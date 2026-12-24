// open: 4:7, 6:7
// A date that is no time gives null for its text of JSON, and not undefined.
const bad = new Date(NaN);
const s: string = bad.toJSON();
const u: string | null = bad.toJSON();
const t: string | undefined = Date.prototype.toJSON.call(bad) as any;
console.log(s, u, t);
