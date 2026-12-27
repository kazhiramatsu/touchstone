// open: 6:7, 10:7
// `Object(x)` gives an object back as it is, wraps any other value, and makes a new one of nothing. Nothing gets out by it.
class Mine { m = 1; }
const mine = new Mine(), any = (x: unknown): any => x;
const a: Mine = Object(mine); console.log(a.m, a === mine);
const b: string = Object("s"); console.log(typeof b);
const c: { [k: string]: any } = Object(undefined); console.log(Object.keys(c).length);
const d: { x?: number } = new Object() as any; console.log(d.x);
const e: Mine = new Object(mine) as any; console.log(e.m);
const f: number = Object(null); console.log(typeof f);
console.log(Symbol.iterator in Object([1]), Object(any(3)) instanceof Number, "x" in Object({ x: 1 }));
mine.m = 2; const g: 1 | 2 = mine.m; console.log(g);
