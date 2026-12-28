// open: 6:7
// A proxy of a function is called wherever that would be, and asks its trap first.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
p();
const n: number = told;
console.log(n);
