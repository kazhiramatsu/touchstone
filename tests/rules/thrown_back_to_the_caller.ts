// open: 10:98, 10:105
// as a library
// What a function of theirs throws comes back to them, and Node never shows it: `toString` in a copy of theirs is not called with the copy.
export interface Cell { x: bigint }
export function told(c: Cell): object { return [{ ...c }, { ...c }]; }
export function copy(c: Cell): object { return { ...c }; }
export function run(f: () => void): void { try { f(); } catch (e) { throw e; } }
export function cell(c: Cell): bigint { const n: bigint = c.x; return n; }
let kept: 1 | 2 = 1;
export function twice(f: () => void): void { try { f(); } catch (e) { kept = 2; throw e; } const n: 1 = kept as 1; void n; }
