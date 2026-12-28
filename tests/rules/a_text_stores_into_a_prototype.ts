// open: 5:1, 5:110, 8:1, 8:109
// What is stored under any name in a prototype is what the instances have there.
class Above { } class Below extends Above { }
(Above.prototype as any)[["a"].join("")] = 1;
function below(o: any, d: any, k: string): number { if (typeof o.a !== "number") return 0; d[k] = "s"; const x: number = o.a; return x; }
console.log(below(new Below(), Above.prototype, ["a"].join("")));
const up: any = { a: 1 }, low: any = { __proto__: up };
function onto(o: any, d: any, k: string): number { if (typeof o.a !== "number") return 0; d[k] = "s"; const x: number = o.a; return x; }
console.log(onto(low, up, ["a"].join("")));
export {};
