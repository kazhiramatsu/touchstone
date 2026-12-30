// open: 4:93, 5:111, 6:163, 7:131, 9:89, 10:72, 11:78, 12:120, 13:113
// The same, where another text has come in the place of the one that was asked, or it is an array that has got shorter.
export {};
function another(s: string): void { let i = 1; while (i < s.length) { s = s.slice(1); const c: string = s[i]!; console.log(c); i++; } }
function shorter(s: string | string[], f: () => void): void { for (let i = 0; i < s.length; i++) { f(); const c: string = s[i]!; console.log(c); } }
function two(s: string, xs: string[], f: () => void): void { const n = Math.min(s.length, xs.length); for (let i = 0; i < n; i++) { f(); const c: string = s[i]!, d: string = xs[i]!; console.log(c, d); } }
function closure(s: string): void { let t = s; const f = (): void => { t = ""; }; for (let i = 0; i < t.length; i++) { f(); const c: string = t[i]!; console.log(c); } }
const o = { s: "abc" };
function under(f: () => void): void { for (let i = 0; i < o.s.length; i++) { f(); const c: string = o.s[i]!; console.log(c); } }
function below(s: string, i: number): void { if (i < s.length) { const c: string = s[i]!; console.log(c); } }
function past(s: string): void { for (let i = 0; i <= s.length; i++) { const c: string = s[i]!; console.log(c); } }
function grows(s: string, xs: string[]): void { if (xs.length <= s.length) for (let i = 0; i < xs.length; i++) { const c: string = s[i]!; console.log(c); if (i < 5) xs.push("x"); } }
function onlyLists(s: string | string[], f: () => void): void { for (let i = 0; i < s.length; i++) { f(); const c: string = s[i]!; console.log(c); } }
const xs = ["a", "b"], ys = ["a", "b"], zs = ["a", "b"];
another("abc"); shorter("ab", () => { }); shorter(xs, () => { xs.pop(); }); two("ab", ys, () => { ys.pop(); }); closure("ab"); under(() => { o.s = ""; }); below("ab", -1); past("ab"); grows("ab", ["a"]); onlyLists(zs, () => { zs.pop(); });
