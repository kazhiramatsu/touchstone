// open: 7:7
// What an object has is called for it, and may be a proxy.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
const o: any = { m: p };
o.m();
const n: number = told;
console.log(n);
