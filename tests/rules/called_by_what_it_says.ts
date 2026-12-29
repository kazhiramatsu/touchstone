// open: 5:14, 5:14, 5:46, 5:74, 5:96, 6:45, 6:73, 7:64, 8:76, 10:14, 10:39, 10:67
// as a library
// Each of these functions is called by whoever finds that the thing is of the type that has it.
type S = { v: "a" | "b"; f(x: number): number } | { v: "c"; g(x: string): number } | { v?: undefined; h(x: boolean): number } | { v: 0 | null; i(x: bigint): number };
export const second = (): S => ({ v: "b", f: (x: any): number => { const s: string = x; return s.length; } });
export const third = (): S => ({ v: "c", g: (x: any): number => { const n: number = x; return n + 1; } });
export const none = (): S => ({ h: (x: any): number => { const n: number = x; return n + 1; } });
export const nothing = (): S => ({ v: null, i: (x: any): number => { const n: number = x; return n + 1; } });
type Bare = { v: 1; f(x: number): number } | { g(x: string): number };
export const bare = (): Bare => ({ g: (x: any): number => { const n: number = x; return n + 1; } });
