// open: 8:67, 9:64, 9:106, 10:66, 10:103
// The same, where the loop goes on with what is no object of the list on one of its ways.
export {};
interface N { v: string; next: N | null }
let turn = 1;
const c = (): boolean => (turn = (turn * 7 + 3) % 11) < 5, no = (): any => null;
const mk = (d: number): N => ({ v: "x", next: d > 0 ? mk(d - 1) : null });
function goesOn(n: N): void { let m: N | null = n; for (;;) { m = m!.next; if (c()) continue; if (!m) break; console.log(m.v); } }
function stores(n: N): void { let m: N | null = n; while ((m = m.next)) { console.log(m.v); if (c()) m = no() as N; } }
function inner(n: N): void { let m: N | null = n; o: while ((m = m.next)) { for (;;) { if (c()) { m = no() as N; continue o; } if (c()) break; } console.log(m.v); } }
for (const f of [goesOn, stores, inner]) try { f(mk(3)); } catch { }
