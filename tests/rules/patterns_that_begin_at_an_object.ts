// open: 7:81
// Where the next find begins is asked of what the program has put there.
interface O { dir?: string }
const a: O = {}, one: any = /b/g;
one.lastIndex = { valueOf(): number { a.dir = undefined; return 0; } };
const show = (x: unknown): void => { console.log(typeof x); };
function f1(o: O): void { if (o.dir === undefined) return; one.test("b"); const s: string = o.dir; show(s); }
a.dir = "x"; f1(a);
