// open: 9:7, 9:18, 9:18, 9:33, 10:1, 10:1, 10:34
// in part: 8:7
// The two functions of a `static accessor` ask the class for what that keeps, and not what they are called for; and an accessor of the instances
// may have the same name.
const lost = (...xs: any[]): any => xs[0];
class Box { static accessor a: any = 1; static accessor #b = "b"; static b(): string { return this.#b; } accessor a = "a"; accessor c = 1; static accessor c = "c"; }
class Below extends Box { }
const { get, set } = Object.getOwnPropertyDescriptor(Box, "a")!;
const v0: null = get!.call({}), v1: number = Below.a, v2: string = Below.b.call(Box), v3: string = new Box().a, v4: number = new Box().c, v5: string = Box.c; lost(v0, v1, v2, v3, v4, v5);
set!.call(undefined, "s"); const v6: number = Box.a; lost(v6);
export {};
// Node's own translation does otherwise: it does not know the word.
