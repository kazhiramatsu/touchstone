// open: 3:7, 3:43, 4:47, 4:120, 5:7, 6:7, 10:7, 10:51, 10:94, 10:133, 12:7
// What a tuple's type says has to be there: an array that may lack it has undefined under that index.
const none: [number, number] = [] as any, one: [number, number] = [1] as any, both: [number, number] = [1, 2] as any;
const either: [number, number?] = [1] as any, some: [number, ...string[]] = [] as any, any: [...string[]] = [] as any, hole: [number, number] = [1, , ] as any;
const nested: { a: [string] }[] = [{ a: [] }] as any;
const cut: [number] = [1]; (cut as any).pop();
function pair(n: number): [number, string] { return [n, "s"]; }
const made: [number, string] = pair(1);
// And no text and no number is a thing with a value under any name.
const text: { [k: string]: string } = "s" as any, number: Record<string, number> = 1 as any, all: Record<string, any> = "s" as any, sign: { [k: string]: symbol } = Symbol.iterator as any;
const read: Record<string, number> = JSON.parse("[]"), thing: Record<string, any> = [1], named: Record<string, number> = { a: 1 }, called: Record<string, any> = () => 1;
const numbers: Record<string, string> = new Uint8Array(1) as any;
