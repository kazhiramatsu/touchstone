// open: 15:131, 27:106, 37:153, 42:155, 50:86, 55:108, 55:144, 55:156, 59:138
// A function that is called between the test and the read puts something into one list, and cuts another: the first one is no shorter for that. Which of them it
// is, and whether it is stored into under a name that a text spells, is asked of each on its own.
const some = (): string[] => ["a", "b", "c"], told = (...all: string[]): string => all[all.length > 1 ? 1 : 0] ?? "";

// (one is put into, the other cut)
const grows = some(), cuts: string[] = [];
const work1 = (): void => { grows.push("d"); cuts.push("a"); cuts.pop(); };
function first(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { work1(); if (xs.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(first(grows));

// (the other way round)
const kept: string[] = some(), left = some();
const work2 = (): void => { kept.push("a"); left.push("a"); left.length = 1; };
function second(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { work2(); if (r.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(second(left));

// (under a text, one of them is a dictionary)
const under = some(), book: Record<string, unknown> = {}, gone: string[] = [];
const work3 = (): void => { under.push("a"); under[0] = "e"; book[told("a", "length")] = 0; gone.push("a"); gone.pop(); };
function third(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { work3(); if (xs.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(third(under));

// (and here it is the list)
const spelt = some(), other: any = {};
const work4 = (): void => { spelt.push("a"); other[told("a", "b")] = 0; (spelt as any)[told("a", "length")] = 0; };
function fourth(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { work4(); const a: string = xs[i]; r += a; } return r; }
console.log(fourth(spelt));

// (where it is only done to the list if it is asked for, and by one function that does it to both)
const at = some(), those = some(), cut = (x: string[]): void => { x.length = 0; };
class Does { run(): void { at.push("a"); } }
class Cuts extends Does { override run(): void { those.push("a"); cut(those); } }
const does: Does[] = [new Does(), new Cuts()];
function fifth(xs: string[], k: number): string { let r = ""; for (let i = 0; i < xs.length; i++) { does[k % 2]?.run(); if (xs.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(fifth(at, 0), fifth(at, 1));
function sixth(xs: string[], k: number): string { let r = ""; for (let i = 0; i < xs.length; i++) { does[k % 2]?.run(); if (xs.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(sixth(those, 0), sixth(those, 1));
const these = some();
class Ends extends Does { override run(): void { these.push("a"); these.length = 1; } }
const ends: Does[] = [new Does(), new Ends()];
function seventh(xs: string[], k: number): string { let r = ""; for (let i = 0; i < xs.length; i++) { ends[k % 2]?.run(); if (xs.length > 9) break; const a: string = xs[i]; r += a; } return r; }
console.log(seventh(at, 0), seventh(these, 1));

// (what stands in an object is looked at in the same way)
type Has = { part: { name: string } | undefined };
const has: Has = { part: { name: "a" } }, loses: Has = { part: { name: "b" } }, by: any = {};
const work7 = (): void => { by[told("a", "part")] = undefined; }, work8 = (): void => { by[told("a", "b")] = undefined; (loses as any)[told("a", "part")] = undefined; };
function eighth(x: Has): string { if (x.part === undefined) return ""; work7(); const p: { name: string } = x.part; return typeof p; }
function ninth(x: Has): string { if (x.part === undefined) return ""; work8(); const p: { name: string } = x.part; return typeof p; }
console.log(eighth(has), ninth(loses));

// (a list in a list: which one it is, says what is put into the outer one)
const rows = [some(), some()], work9 = (y: number): void => { rows[y] = []; };
function tenth(g: string[][]): string { let r = ""; for (let y = 0; y < g.length; y++) for (let i = 0; i < g[y].length; i++) { work9(y); const a: string = g[y][i]; r += a; } return r; }
console.log(tenth(rows));
// (stored into twice: once under a text, and once under a number)
const twice = some(), work10 = (x: any, k: string, n: number): void => { x[k] = 1; x[n] = "a"; };
function eleventh(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { work10(twice, told("a", "length"), 0); const a: string = xs[i]; r += a; } return r; }
console.log(eleventh(twice));
export {};
