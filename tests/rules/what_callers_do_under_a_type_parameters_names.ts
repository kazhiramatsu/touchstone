// open: 6:59, 6:81, 12:1, 12:1, 13:41, 16:1, 16:1, 19:1, 19:1, 19:56
// in part: 7:89
// as a library
// Whoever calls this reaches what stands under the names of a type parameter: they call what is there, and store what the type lets them.
const lent: any = {}, list: any = [""];
const call = (n: number): string => n.toFixed(), wrong = (n: number): string => n.toFixed();
export function made<K extends string>(k: K): Record<K, (n: number) => string> { return { [k]: call } as Record<K, (n: number) => string>; }
export function otherwise<K extends string>(k: K): Record<K, (n: string) => string> { return { [k]: wrong } as any; }
export function lend<K extends string>(_: K): Readonly<Record<K, string>> { return lent; }
export function gives<T extends unknown[]>(_: T): { [P in keyof T]: number | string } { return list; }
export function nothing(): number[] { return Object.values(lent); }
export function first(): string { return list[0]; }
export function store<K extends string>(o: Record<K, number>, k: K): void { (o as any)[k] = "x"; }
const texts: any = ["a"];
export function lendTexts<T extends string[]>(_: T): { [P in keyof T]: string } { return texts; }
export function firstText(): string { return texts[0]; }
const maybe: any = {};
export function lendMaybe<K extends string>(_: K): Partial<Record<K, string>> { return maybe; }
export function all(): string[] { return Object.values(maybe); }
