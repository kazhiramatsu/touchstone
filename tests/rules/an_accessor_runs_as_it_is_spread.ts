// open: 4:93
// What is spread is read, and an accessor may change anything.
const g: { x?: number } = { x: 1 };
const f = (from: any): void => { if (g.x !== undefined) { const o: any = { ...from }; const n: number = g.x; console.log(n, o); } };
f({ y: 1 });
f({ get z(): number { g.x = undefined; return 1; } });
export {};
