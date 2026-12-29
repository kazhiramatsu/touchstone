// open: 4:14, 4:14, 6:14, 7:1, 9:1
// as a library
// Every function is called by `call`, `apply` and `bind` as well, those of the module and those that callers hand over.
export const one = (): number => 1;
(one as any).call = () => "x";
export const two = (): number => 2;
export function bound(f: () => number): number { (f as any).bind = () => "x"; return f(); }
export class Phone { call(n: number): number { return n; } }
export function rung(p: Phone): number { return p.call(1); }
