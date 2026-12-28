// A loop that goes on only where its variable has got something: what stands at its head is not all that the loop stores there.
export {};
interface N { v: string; next: N | null }
let turn = 1;
const c = (): boolean => (turn = (turn * 7 + 3) % 11) < 5;
const mk = (d: number): N => ({ v: "x", next: d > 0 ? mk(d - 1) : null });
function tests(n: N): void { let m: N | null = n; while ((m = m.next)) console.log(m.v); }
function breaks(n: N): void { let m: N | null = n; for (;;) { m = m.next; if (!m) break; console.log(m.v); } }
function after(n: N): void { let m: N | null = n; do { console.log(m.v); } while ((m = m.next) !== null); }
function goesOn(n: N): void { let m: N | null = n; while ((m = m.next)) { if (c()) continue; const s: string = m.v; console.log(s); } }
function puts(n: N): void { let m: N | null = n; for (let i = 0; i < 3; i++) { m = m.next; if (m === null) m = n; } console.log(m.v); }
for (const f of [tests, breaks, after, goesOn, puts]) f(mk(3));
