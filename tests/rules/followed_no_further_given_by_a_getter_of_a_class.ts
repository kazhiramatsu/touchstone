// open: 5:11, 7:7
// And so may that of a class.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
class A { get valueOf() { return p; } }
+(new A() as any);
const n: number = told;
console.log(n);
