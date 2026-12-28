// open: 6:7
// Most functions of the library are not said to do with a proxy what the language does.
let told: any = 1;
const p: any = new Proxy({ a: 1 } as any, { getOwnPropertyDescriptor(): any { told = "told"; return undefined; } });
Object.prototype.hasOwnProperty.call(p, "b");
const n: number = told;
console.log(n);
