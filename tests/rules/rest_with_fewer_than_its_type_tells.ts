// open: 4:14, 4:72, 5:7, 5:25, 6:15, 6:73, 7:7, 8:117, 9:7, 10:15, 10:112, 11:34
// The array of the rest has as many elements as the call has handed over, whatever the type of the parameter tells apart.
const lost = (...xs: any[]): any => xs[0];
const one = (...args: [] | [string]): any => { if ("0" in args) return args[0]; const left = args; return [left]; };
const v0: null = one(), v1: string = one("a"); lost(v0, v1);
const none = (...args: [] | [string]): any => { if ("0" in args) return args[0]; const left: any = args; return left; };
const v2: null = none(); lost(v2);
const two = (...args: [string, number?]): any => { const s: string = args[0]; if (!("1" in args)) return [s]; const n: number = args[1]!; return n; };
const v3: null = two("a"); lost(v3);
const more = (...args: [string, number, ...boolean[]]): any => { const any: any = args; if ("1" in any) return args[0]; return any; };
const v4: string = more("a", 1), v5: null = (more as any)("a"), v6: string = more("a", 1, true, false); lost(v4, v5, v6);
export {};
