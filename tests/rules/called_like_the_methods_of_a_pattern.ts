// open: 7:79
// `exec` and `test` may be methods of the program's own too.
interface O { dir?: string }
const a: O = {}, show = (x: unknown): void => { console.log(typeof x); };
class Q { exec(): number { a.dir = undefined; return 1; } test(): boolean { return true; } }
const either = (n: number): any => (n > 1 ? /b/ : new Q()), q = either(1);
function f1(o: O): void { if (o.dir === undefined) return; q.exec("b"); const s: string = o.dir; show(s); }
function f2(o: O): void { if (o.dir === undefined) return; q.test("b"); const s: string = o.dir; show(s); }
for (const f of [f1, f2]) { a.dir = "x"; f(a); }
