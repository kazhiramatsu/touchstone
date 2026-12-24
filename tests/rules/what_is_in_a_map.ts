// open: 2:103, 3:74, 4:67
const m: any = new Map<string, any>([["a", 5]]); const n: Map<string, string> = m; console.log(typeof n.get("a"));
const q: any = Promise.resolve(5); const w: Promise<string> = q; w.then((s) => console.log(typeof s));
const b: any = new Set([1]); const z: Set<string> = b; z.forEach((s) => console.log(typeof s));
