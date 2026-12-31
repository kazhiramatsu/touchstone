import { Kind, type Shape } from "./shape.ts";
declare global { var totals: number; }
export const total = (ns: number[]): number => { let n = 0; for (const m of ns) n += m; globalThis.totals = n; return n; };
export const round = (n: number): number => Math.round(n);
export const kinds = (): typeof Kind => Kind;
export const none: Shape[] = [];
