// open: 4:12, 4:28, 6:12, 6:28, 8:12, 8:28
const a: number[] = [1];
Object.defineProperty(a, "length", { value: 3 });
for (const x of a) { const y: number = x; console.log(typeof y); }
const b: number[] = [1]; Reflect.set(b, "length", 4);
for (const x of b) { const y: number = x; console.log(typeof y); }
const c: number[] = [1]; Object.assign(c, { length: 3 });
for (const x of c) { const y: number = x; console.log(typeof y); }
