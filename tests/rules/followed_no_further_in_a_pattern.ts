// open: 5:7
// A pattern walks through a proxy of a list, which is asked for its iterator, its length and its elements.
let told: any = 1;
const p: any = new Proxy([1] as any, { get(t: any, k: any): any { told = "told"; return t[k]; } }), [a] = p;
const n: number = told;
console.log(n, a);
