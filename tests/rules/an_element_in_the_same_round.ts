// in part: 7:17, 7:79, 7:101, 7:135, 9:42, 9:131, 9:163, 10:7
// What a loop counts has one value in each of its rounds: an element that was asked for by it is the one that is read by it again.
type Some = (string | undefined)[];
const xs: Some = ["a", undefined, "b"], rows: Some[] = [["a", undefined], ["b"]];
function skips(xs: Some): string { let s = ""; for (let i = 0; i < xs.length; i++) { if (xs[i] === undefined) continue; const t: string = xs[i]!; s += t; } return s; }
function waits(xs: Some): string { const all: (() => string)[] = []; for (let i = 0; i < 3; i += 1) if (typeof xs[i] === "string") { const t: string = xs[i]!; all.push(() => t + i); } return all.map((f) => f()).join(); }
function groups(m: RegExpExecArray): string { let s = ""; for (let i = 1; i < m.length; i++) { if (!m[i]) continue; const t: string = m[i]!; s += t; } return s; }
function nested(rows: Some[]): string { let s = ""; for (let i = 0; i < rows.length; i++) for (let j = 0; j < rows[i]!.length; j++) { if (rows[i]![j] === undefined) continue; const t: string = rows[i]![j]!; s += t; } return s; }
function puts(n: number): string { const all: { [k: number]: string } = {}; let s = ""; for (let i = 0, j = n; i < j; i++, j--) { all[i] = "p"; const t: string = all[i]!; s += t; } return s; }
const found = /(a)|(b)/.exec("b");
console.log(skips(xs), waits(xs), found === null ? "" : groups(found), nested(rows), puts(4));
export {};
