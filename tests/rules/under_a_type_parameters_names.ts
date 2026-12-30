// open: 9:1, 9:1, 9:76, 10:1, 10:1, 11:1, 11:1, 12:1, 12:1, 12:82, 13:1, 13:1, 13:65, 14:1, 14:1, 14:83, 15:1, 15:1, 16:1, 16:1, 16:80, 17:1, 17:1, 18:1, 18:1
// in part: 20:73, 22:78, 24:107, 26:72, 28:82
// as a library
// What stands under the names of a mapped type that are a type parameter's is asked for as if they were any text: TypeScript tells of none of them.
type Lists<K extends string, V> = { [P in K]: V[] };
type Counts<K extends string, V> = { [P in K]: number[] };
type Getters<T> = { [K in keyof T]: () => T[K] };
type Less<K extends string> = Partial<Record<K, number>>;
export function record<K extends string>(k: K): Record<K, number> { return { [k]: "x" as any } as Record<K, number>; }
export function written<K extends string>(k: K): { [P in K]: number } { const r: any = {}; r[k] = "x"; return r; }
export function keysOf<T extends object>(t: T): { [P in keyof T]: string } { const r: any = {}; for (const k in t) r[k] = 1; return r; }
export function ofLetters<K extends "a" | "b">(k: K): Record<K, number> { return { [k]: "x" as any } as Record<K, number>; }
export function maybe<K extends string>(k: K): Less<K> { return { [k]: "x" as any } as Less<K>; }
export function beside<K extends string>(k: K): Record<K | "id", number> { return { id: 1, [k]: "x" as any } as Record<K | "id", number>; }
export function renamed<K extends string>(k: K): { [P in K as `on${P}`]: () => void } { return { ["on" + k]: 1 } as any; }
export function counts<K extends string, V>(k: K, v: V): Counts<K, V> { return { [k]: ["x" as any] } as Counts<K, V>; }
export function getters<T extends object>(o: T): Getters<T> { const r: any = {}; for (const k in o) r[k] = 1; return r; }
export function each<T extends readonly unknown[]>(xs: T): { [P in keyof T]: string } { return xs.map(() => 1) as any; }
// (and these are what they say)
export function one<K extends string>(k: K): Record<K, number> { return { [k]: 1 } as Record<K, number>; }
export function none<K extends string>(_: K): Less<K> { return {}; }
export function lists<K extends string, V>(k: K, v: V): Lists<K, V> { return { [k]: [v] } as Lists<K, V>; }
export function mapped<T extends object, U>(o: T, f: (v: T[keyof T]) => U): { [K in keyof T]: U } { const r = {} as { [K in keyof T]: U }; for (const k in o) r[k] = f(o[k]); return r; }
export function pick<T extends object, K extends keyof T>(o: T, ks: readonly K[]): Pick<T, K> { const r = {} as Pick<T, K>; for (const k of ks) r[k] = o[k]; return r; }
export function omit<T extends object, K extends keyof T>(o: T, k: K): Omit<T, K> { const { [k]: _, ...rest } = o; return rest; }
export function giving<T extends object>(o: T): Getters<T> { const r = {} as Getters<T>; for (const k in o) r[k] = () => o[k]; return r; }
export function sum<K extends string>(o: Less<K>): number { let n = 0; for (const k in o) n += o[k] ?? 0; return n; }
export function entries<K extends string, V>(o: Record<K, V>): [K, V][] { return Object.entries(o) as [K, V][]; }
export function texts<T extends readonly number[]>(xs: T): { [P in keyof T]: string } { return xs.map((x) => x.toFixed()) as any; }
