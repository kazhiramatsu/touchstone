// open: 4:61, 6:62, 10:72, 12:107, 14:62, 16:63, 18:73, 20:74, 24:69, 26:103, 28:66, 30:83, 32:61
// A parameter that is given something else once, by whatever way, or that something else is put into, may be no index of the list that it is less long than.
const xs: readonly string[] = ["a", "b"];
function half(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
half(0); half(0.5);
function below(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
let k = 0;
const back = (): void => { k -= 1; };
back(); below(k);
function lowered(i: number): void { i -= 1; if (i < xs.length) { const t: string = xs[i]!; void t; } }
lowered(0);
function within(i: number): void { const put = (): void => { i = -1; }; put(); if (i < xs.length) { const t: string = xs[i]!; void t; } }
within(0);
function given(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
given(0); [-1].forEach(given);
function spread(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
spread(0); spread(...([-1] as [number]));
const named = function by(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; if (i === 1) by(-1); } };
named(1);
function second(_: number, i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
second(0, -1);
let taken = 0;
[taken] = [-1];
const byPattern = (i: number): void => { if (i < xs.length) { const t: string = xs[i]!; void t; } };
byPattern(taken);
function moved(i: number): void { const put = (): void => { i++; }; if (i < xs.length) { put(); const t: string = xs[i]!; void t; } }
moved(0); moved(1);
function less(i: number): void { i--; if (i < xs.length) { const t: string = xs[i]!; void t; } }
less(0);
function down(i: number): void { for (let j = xs.length - 1; j >= i; j--) { const t: string = xs[j]!; void t; } }
down(0); down(-1);
function made(i: number): void { if (i < xs.length) { const t: string = xs[i]!; void t; } }
made(0); new (made as any)(-1);
export {};
