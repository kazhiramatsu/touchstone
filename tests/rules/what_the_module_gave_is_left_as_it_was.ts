// as a library
// An instance that callers hand over may be one that the module has given them. As long as nothing is put there that has another type, that opens nothing.
type Any = string | number;
export class Vector { constructor(private readonly x: number, private readonly y: number) { } plus(o: Vector): Vector { return new Vector(this.x + o.x, this.y + o.y); } same(o: Vector): boolean { return this.x === o.x && this.y === o.y; } }
export class Link { private next: Link | null = null; private v = 1; second(o: Link): number { return o.next ? o.next.v : 0; } join(o: Link | null): void { this.next = o; } }
export class Either { private x: Any = "a"; set(x: Any): void { this.x = x; } text(o: Either): string { return typeof o.x === "string" ? o.x : ""; } }
const kept: readonly string[] = ["a"];
export const all = (): readonly string[] => kept, first = (): string => kept[0]!;
export interface Kept { readonly z: string }
const one: Kept = { z: "a" };
export const keep = (): Kept => one, z = (): string => one.z, drop = (o: { z?: string }): void => { delete o.z; };
