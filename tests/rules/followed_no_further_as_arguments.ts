// open: 5:51
// The elements of a proxy are what a call is given: its trap is asked for the length and for each of them.
let told: any = 1;
const p: any = new Proxy([1] as any, { get(t: any, k: any): any { told = "told"; return t[k]; } }), many = (...xs: any[]): number => xs.length;
if (typeof told === "number") { many(...p); const n: number = told; console.log(n); }
