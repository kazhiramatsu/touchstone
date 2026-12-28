// open: 7:13, 9:45, 14:103
// What a type says of what stands under symbols, or under some texts alone, is asked nowhere: it is proved in part.
// in part: 5:12, 6:12, 8:13, 8:60, 9:7, 9:21, 9:32, 9:57, 9:61, 11:14, 14:15, 14:55
export {};
const by = (k: symbol): Record<symbol, number> => ({ [k]: "x" as any });
const on = (k: string): { [k: `on${string}`]: number } => ({ ["on" + k]: "x" as any } as any);
const any = (k: symbol): Record<PropertyKey, number> => ({ [k]: "x" as any });
const own = <K extends symbol>(k: K): Record<K, number> => ({ [k]: "x" as any }) as Record<K, number>;
const s = Symbol(), a = by(s), b = on("a"), c = any(s), d = own(s);
console.log(a, b, c, d);
const both = (k: string): { [k: string]: unknown; [n: number]: number } => ({ [k]: "x" }), same = (k: string): { [k: string]: string; [n: number]: string } => ({ [k]: "x" });
console.log(both("1"), same("1"));
type Of<K extends string, V> = { [P in K]: V[] }; type Numbers<K extends string> = Of<K, number>;
const alias = <K extends string>(k: K): Numbers<K> => ({ [k]: ["x" as any] }) as Numbers<K>, x: any = alias("a");
