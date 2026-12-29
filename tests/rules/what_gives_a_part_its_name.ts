// open: 5:86, 6:102, 7:99
// What stands in brackets where an object is written out may be an object, which becomes a text there.
interface O { dir?: string }
const a: O = {}, text: any = { toString: (): string => { a.dir = undefined; return "a"; } };
function f1(o: O): void { if (o.dir === undefined) return; void { [text]: 1 }; const s: string = o.dir; void s; }
function f2(o: O): void { if (o.dir === undefined) return; const q: any = { b: 1, [text]: 1 }; const s: string = o.dir; void [q, s]; }
function f3(o: O): void { if (o.dir === undefined) return; void { [text]() { return 1; } }; const s: string = o.dir; void s; }
function f4(o: O, k: string): void { if (o.dir === undefined) return; void { [k]: 1, ["b"]: 2 }; const s: string = o.dir; void s; }
for (const f of [f1, f2, f3, f4]) { a.dir = "x"; f(a, "c"); }
export {};
