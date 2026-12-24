// open: 2:59, 3:46, 3:63, 3:75, 4:70, 4:84
function* g(): Generator<number, string, boolean> { const b: boolean = yield 1; console.log(typeof b); return "x"; }
const it = g(); it.next(); const r = it.next(7 as any); const v: string = r.value as string; console.log(typeof v);
async function a(): Promise<number> { return "s" as any; } a().then((n) => { const m: number = n; console.log(typeof m); });
// in part: 3:17, 3:34, 3:38, 3:75
