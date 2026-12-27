// open: 6:51, 6:111
// first: 6:51
// Until the run has got to the function, all that has stood anywhere is in the certificate. Then it goes on by itself.
interface Route { path: string }
const table: Record<string, Route[]> = { get: [{ path: "/" }] };
const first = (method: string): string => { const rs = table[method]; if (!rs) return "none"; for (const r of rs) return r.path; return "empty"; };
const tries = (f: () => unknown): unknown => { try { return f(); } catch (e) { return e instanceof TypeError; } };
console.log(first("get"), first("post"));
console.log(tries(() => first(["to", "String"].join(""))));
