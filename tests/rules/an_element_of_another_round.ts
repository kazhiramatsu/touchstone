// open: 5:118, 7:145, 9:192, 11:156, 13:191, 14:15, 16:108, 18:44, 18:122, 20:138, 22:37, 22:105
// What a loop counts is another one where something else than the head of the loop puts something into it, and from one round to the next.
type Some = (string | undefined)[];
const xs: Some = ["a", undefined, "b", undefined];
function moved(xs: Some): void { for (let i = 0; i < xs.length; i++) { if (xs[i] === undefined) continue; i++; const t: string = xs[i]!; void t; } }
moved(xs);
function called(xs: Some): void { for (let i = 0; i < 3; i++) { const up = (): void => { i++; }; if (xs[i] === undefined) continue; up(); const t: string = xs[i]!; void t; } }
called(xs);
function later(xs: Some): void { const ups: (() => void)[] = []; for (let i = 0; i < 3; ups.push(() => { i++; })) { if (i > 1 || xs[i] === undefined) { i++; continue; } ups.at(-1)?.(); const t: string = xs[i]!; void t; i++; } }
later(xs);
function kept(xs: Some): void { let up = (): void => {}; for (let i = 0; i < 3; i++, up = () => { i++; }) { if (xs[i] === undefined) continue; up(); const t: string = xs[i]!; void t; } }
kept(["a", "b", undefined, undefined]);
function headed(xs: Some): void { for (let i = 0, a = (xs[i] = "a"); i < 3; i++) { void a; xs[i] = "b"; if (i === 2) break; } for (let i = 0; xs[i] !== undefined; i++, take(xs[i]!)) { const t: string = xs[i]!; void t; } }
function take(t: string): void { void t; }
headed(["a", undefined, undefined, undefined]);
function whiled(xs: Some): void { let i = 0; while (i < xs.length) { if (xs[i] !== undefined) { i++; const t: string = xs[i]!; void t; } i++; } }
whiled(xs);
function shared(xs: Some): void { for (var i = 0; i < xs.length; i++) { if (xs[i] === undefined) continue; bump(); const t: string = xs[i]!; void t; } function bump(): void { i++; } }
shared(xs);
function cleared(xs: Some): void { for (let i = 0; i < xs.length; i++) { if (xs[i] === undefined) continue; xs[i + 0] = undefined; const t: string = xs[i]!; void t; } }
cleared(["a"]);
function over(xs: Some): void { let last = ""; for (let i = 0; i < xs.length; i++) { if (i > 0) { const t: string = xs[i]!; last = t; } if (xs[i] === undefined) return; } void last; }
over(xs);
export {};
