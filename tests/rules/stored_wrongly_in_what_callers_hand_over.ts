// open: 6:55, 7:80, 8:80, 9:87, 16:7, 17:15, 17:52, 17:52, 18:107, 20:14, 20:21, 22:68, 27:78, 27:92
// as a library
// That undefined or null is stored where the type has none is told where it is stored. What is said of the rest holds until then: so what
// callers hand over is by its type elsewhere, and only what the module has made itself has it from then on.
interface Item { name: string; next?: Item | null }
export const named = (i: Item, s?: string): void => { i.name = s!; };
export const first = (all: Item[], other: (Item | null)[]): void => { all[0] = other[0] as Item; };
export const put = (all: Record<string, Item>, k: string, i?: Item): void => { all[k] = i!; };
export const spelt = (i: { title: string }, s: string | null): void => { i["title"] = s as string; };
export const names = (all: Item[], by: Record<string, Item>): string[] => [...all, ...Object.values(by)].map((i) => i.name);
export const title = (i: { title: string }): string => i.title;
// (what the type lets be there is there)
export const last = (i: Item): void => { i.next = null; };
export const after = (i: Item): Item | null | undefined => i.next;
interface Row { cell: number }
const rows: Row[] = [{ cell: 1 }];
const fill = (all: Row[], other: Row[]): void => { all[0] = other[0]!; };
export const filled = (all: Row[], other: Row[]): number => { fill(all, other); fill(rows, other); return rows.length; };
export const cells = (all: Row[]): number[] => all.map((r) => r.cell);
export const mine = (): Row[] => rows;
class Box { item: boolean = true; }
export const open = (b: { item: boolean }, i?: boolean): void => { b.item = i!; };
export const box = (): Box => { const b = new Box(); open(b, true); return b; };
export const held = (b: { item: boolean }): boolean => b.item;
// (a class's own field asks what is stored there of the instances that are made here)
export class Pair<T> { one: T; two = 1n; constructor(one: T) { this.one = one; } }
export const both = (p: Pair<symbol>, one?: symbol, two?: bigint): void => { p.one = one!; p.two = two!; };
export const each = (p: Pair<symbol>): [symbol, bigint] => [p.one, p.two];
