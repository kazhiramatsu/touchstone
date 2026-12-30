// open: 6:14, 6:22, 6:44, 6:44
// as a library
// What an instance finds in its class is gone.
export class Point { constructor(at: number) { this.at = at; } at: number; twice(): number { return this.at * 2; } }
export const again = (p: Point): boolean => structuredClone(p) instanceof Point;
export const twice = (p: Point): number => structuredClone(p).twice();

if (again(new Point(1)) || "twice" in structuredClone(new Point(1))) throw new Error("not so");
