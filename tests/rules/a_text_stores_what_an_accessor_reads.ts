// open: 4:1, 4:111, 7:1, 7:112
// What an accessor gives is another thing once something else is stored where it reads.
class Held { _v: any = 1; get v(): any { return this._v; } }
function read(o: Held, k: string): number { if (typeof o.v !== "number") return 0; (o as any)[k] = "s"; const x: number = o.v; return x; }
function beside(o: Held, d: any, k: string): number { if (typeof o.v !== "number") return 0; d[k] = "s"; const x: number = o.v; return x; }
class Far { h: any = { x: 1 }; get v(): any { return this.h.x; } }
function further(o: Far, d: any, k: string): number { if (typeof o.v !== "number") return 0; d[k] = "s"; const x: number = o.v; return x; }
const far = new Far(); console.log(further(far, far.h, ["x"].join("")));
console.log(read(new Held(), ["_v"].join("")), beside(new Held(), {}, ["_v"].join("")));
export {};
