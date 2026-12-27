// open: 8:81, 9:81, 10:81
// The program may give a pattern an `exec` or a `test`, and what calls the pattern's method runs that.
interface O { dir?: string }
const a: O = {}, one: any = /b/, two: any = /b/;
one.exec = (): any => { a.dir = undefined; return null; };
two.test = (): any => { a.dir = undefined; return true; };
const show = (x: unknown): void => { console.log(typeof x); };
function f1(o: O): void { if (o.dir === undefined) return; one.exec("b"); const s: string = o.dir; show(s); }
function f2(o: O): void { if (o.dir === undefined) return; two.test("b"); const s: string = o.dir; show(s); }
function f3(o: O): void { if (o.dir === undefined) return; one.test("b"); const s: string = o.dir; show(s); }
for (const f of [f1, f2, f3]) { a.dir = "x"; f(a); }
