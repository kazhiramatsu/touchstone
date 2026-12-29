// The methods that a number and a text have do what TypeScript says of them, so either is of a type that asks for such a method.
function shown(x: { toFixed(n: number): string }): string { return x.toFixed(2); }
function part(x: { toFixed(n: number): string } & { toString(): string }): string { return x.toFixed(2) + x.toString(); }
function first(x: { at(i: number): string | undefined; length: number }): string { return x.at(0) ?? ""; }
const all: { toFixed(n: number): string }[] = [1, 2];
for (const x of all) shown(x);
const some: Record<string, { toString(): string }> = { a: 1, b: "b", c: true, d: 5n, e: Symbol.iterator };
for (const k in some) void some[k]!.toString();
shown(1); part(1); first("abc");
export {};
