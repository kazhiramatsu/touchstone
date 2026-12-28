// open: 4:7
// What inherits from a proxy asks its trap for all that it has not itself. Nothing here follows that: the proxy counts as something from outside.
const p: any = new Proxy({} as any, { get: () => "trap" }), o: any = { __proto__: p };
const n: number = o.x;
console.log(n);
