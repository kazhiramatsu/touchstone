// open: 5:99, 5:103, 6:1, 6:1, 6:77, 6:120, 6:132, 9:119, 9:123
// as a library
class A { v = 1 }
export type { A };
export function go(log: (...xs: A[]) => void): number { const a = new A(); a.v = 1; log(a); const n = a.v as 1; return n; }
export function go2(f: (a: { k: string | number }) => void): string { const o: { k: string } = { k: "a" }; f(o); const s: string = o.k; return s; }
export function go3(f: (g: (x: number) => string) => string | undefined): string { const s: string | undefined = f((x) => { const n: number = x; return String(n); }); return s ?? "none"; }
// (a method of theirs that stands in place of this one is handed the rest too)
export class Logs { log(...xs: A[]): void { void xs; } go4(): number { const a = new A(); a.v = 1; this.log(a); const n = a.v as 1; return n; } }
export {};
