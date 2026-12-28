// open: 7:7
// A trap may be a proxy itself.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
const q: any = new Proxy({} as any, { get: p });
q.x;
const n: number = told;
console.log(n);
