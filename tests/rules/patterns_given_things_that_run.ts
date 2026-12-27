// open: 6:69, 6:82, 7:69, 7:82, 8:71, 8:84, 9:76, 9:149, 10:90, 11:86
// What a pattern is given may be an object, which is asked for its text, and a function that is given to `replace` runs for each find.
interface O { dir?: string }
const a: O = {}, less = (): string => { a.dir = undefined; return "a"; }, text: any = { toString: less }, one = /b/;
const show = (x: unknown): void => { console.log(typeof x); };
function f1(o: O): void { if (o.dir === undefined) return; one.test(text); const s: string = o.dir; show(s); }
function f2(o: O): void { if (o.dir === undefined) return; one.exec(text); const s: string = o.dir; show(s); }
function f3(o: O): void { if (o.dir === undefined) return; new RegExp(text); const s: string = o.dir; show(s); }
function f4(o: O): void { if (o.dir === undefined) return; new RegExp("a", { toString(): string { a.dir = undefined; return "g"; } } as any); const s: string = o.dir; show(s); }
function f5(o: O): void { if (o.dir === undefined) return; "b".replace(one, less); const s: string = o.dir; show(s); }
function f6(o: O): void { if (o.dir === undefined) return; void { [text]: 1 }; const s: string = o.dir; show(s); }
for (const f of [f1, f2, f3, f4, f5, f6]) { a.dir = "x"; f(a); }
