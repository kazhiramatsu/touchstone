// open: 5:60
// A list becomes a text by its `join`, which asks each element how that does.
let told: any = 1;
const p: any = new Proxy([{ toString(): string { told = "told"; return "x"; } }] as any, {});
if (typeof told === "number") { console.log(`${p}`); const n: number = told; console.log(n); }
