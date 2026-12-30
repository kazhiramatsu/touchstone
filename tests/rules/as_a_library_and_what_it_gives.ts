// open: 3:14, 4:14, 4:14, 4:14, 4:54, 7:1
// as a library
export const f: () => number = (() => "s") as any;
export const o: { m(): number; g: () => string } = { m() { return "x" as any; }, g: (() => 1) as any };
export function h(): number { return 1; }
class A { a = 1 }
export async function p(): Promise<A> { return "no" as any; }
export {};
// nobody calls: 6:1
