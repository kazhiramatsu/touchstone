// open: 7:7
// A getter may give the function that says how something becomes a text.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
const o: any = { get toString() { return p; } };
`${o}`;
const n: number = told;
console.log(n);
