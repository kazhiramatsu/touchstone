// open: 7:7
// So is what is to become a text for its `toString`, which it may have from the start.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
const o: any = { toString: p };
`${o}`;
const n: number = told;
console.log(n);
