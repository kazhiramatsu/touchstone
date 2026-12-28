// open: 8:52, 8:63, 8:75, 8:96, 8:109, 8:120
// The names of what stands behind a type parameter are those of what the program hands over for it: each is asked for.
export {};
const keys = <T extends object>(o: T): (keyof T)[] => Object.keys(o) as (keyof T)[], on = <T extends object>(o: T): (keyof T)[] => keys(o);
const pairs = <T extends object>(o: T): [keyof T, T[keyof T]][] => Object.entries(o) as [keyof T, T[keyof T]][];
const gone = <T extends object>(o: T): (keyof T)[] => { const r: (keyof T)[] = []; for (const k in o) r.push(k); return r; };
const a: ("a" | "b")[] = keys({ a: 1, b: 2 }), b: "a"[] = on({ a: 1 }), c: ["a", number][] = pairs({ a: 1 }), d: "a"[] = gone({ a: 1 });
const less: { a: number } = { a: 1, c: 2 } as any, e: "a"[] = keys(less), f: ["a", number][] = pairs(less), g: "a"[] = gone(less);
console.log(a, b, c, d, e, f, g);
