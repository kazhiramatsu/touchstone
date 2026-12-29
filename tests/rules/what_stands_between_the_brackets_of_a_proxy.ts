// open: 4:67, 5:108, 6:101, 7:119
// `p[k]` and `p[k] = v` make a text of k before any trap of p runs: for that a trap of k, or a method of its own, is asked.
const text = (): any => "a";
{ const p: any = new Proxy({}, { get(t: any, k: any): any { const n: string = k; void n; return undefined; } }); try { void p[p]; } catch { } }
{ const p: any = new Proxy({}, { set(): boolean { return true; } }), k: any = { toString(): string { const n: number = text(); return "a" + n; } }; p[k] = 1; }
{ const p: any = new Proxy({}, { get(): any { return 1; } }), k: any = { toString(): string { const n: number = text(); return "a" + n; } }; void p[k]; }
{ const p: any = new Proxy({}, { defineProperty(): boolean { return true; } }), k: any = { toString(): string { const n: number = text(); return "a" + n; } }; Reflect.set({}, k, 1, p); }
export {};
