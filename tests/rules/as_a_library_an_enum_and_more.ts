// open: 4:1, 4:1, 4:1, 4:1, 5:25, 5:72, 5:94, 5:124, 5:133, 5:142, 8:13, 8:25, 8:25, 8:36, 8:36
// as a library
// An enum gives its callers numbers and texts, and what a namespace of its name adds to it.
export enum Kind { a, b }
export namespace Kind { export function of(x: any): Kind { return x; } export function other(k: Kind): Kind { return k === Kind.a ? Kind.b : Kind.a; } }
export enum Alone { a = "a", b = "b" }
export namespace Alone { export type Of = Alone.a; }
console.log(Kind.of(1), Kind.other(Kind.a));
