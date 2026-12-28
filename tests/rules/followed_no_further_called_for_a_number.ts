// open: 8:7
// What is to become a number is asked for its `valueOf`, by the kernel.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
const o: any = {};
o.valueOf = p;
+o;
const n: number = told;
console.log(n);
