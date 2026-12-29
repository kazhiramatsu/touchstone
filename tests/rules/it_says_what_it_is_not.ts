// open: 5:14, 5:14, 5:21, 5:93, 5:119
// as a library
// What says now this and now that is of no type of the union, and whoever gets it takes it for either.
type S = { kind: "a"; f(x: number): number } | { kind: "b"; g(x: string): number };
export const make = (later: (f: () => void) => void): S => { const s: any = { kind: "a", f: (x: any): string => x, g: (x: any): number => x }; later(() => { s.kind = "b"; }); return s; };
