// open: 16:62, 17:57, 18:50, 19:62, 20:37, 20:54, 21:51, 22:60, 23:68, 24:61, 25:107, 26:122, 28:56, 29:64, 30:69, 30:69, 30:88, 31:65, 32:70, 33:77, 35:123
// `forEach` and its like call for an element that is there, and what `keys()` and `entries()` give is an index of one: `xs[i]` is no undefined, until
// something is taken out, or something else is put into `i` or `xs`. `find` and its like ask for what is gone as well; a function that has a name may be
// called by others.
const three = (): number[] => [1, 2, 3];
{ const xs = three(); xs.forEach((_, i) => { const y: number = xs[i]; void y; }); }
{ const xs = three(); xs.forEach(function (_, i) { const y: number = xs[i]; void y; }); }
{ const xs = three(); void xs.map((x, i) => { const y: number = i > 0 ? xs[i - 1] : x; return y; }); }
{ const xs = three(); void xs.reduce((sum, _, i) => { const y: number = xs[i]; return sum + y; }, 0); }
{ const xs = three(), ys = three(); if (xs.length === ys.length) xs.forEach((_, i) => { const y: number = i < ys.length ? ys[i] : 0; void y; }); }
{ const xs = three(); for (const i of xs.keys()) { const y: number = xs[i]; void y; } }
{ const xs = three(); for (const [i, x] of xs.entries()) { const y: number = xs[i]; void (y + x); } }
class Row { of = three(); each(): void { this.of.forEach((_, i) => { const y: number = this.of[i]; void y; }); for (const i of this.of.keys()) { const y: number = this.of[i]; void y; } } }
new Row().each();
// (and these are not, or not always)
{ const xs = three(); xs.forEach((_, i) => { xs.pop(); const y: number = xs[i]; void y; }); }
{ const xs = three(); xs.forEach((_, i) => { i++; const y: number = xs[i]; void y; }); }
{ let xs = three(); xs.forEach((_, i) => { const y: number = xs[i]; void y; xs = []; }); }
{ const xs = three(), ys = [1]; xs.forEach((_, i) => { const y: number = ys[i]; void y; }); }
{ const xs = three(); xs.findIndex((_, i) => { const y: number = xs[i]; xs.pop(); return y > 9; }); }
{ const xs = three(); xs.reduce((_, i) => { const y: number = xs[i]; void y; return i; }, 0); }
{ const xs = three(); xs.forEach((_, j, i: any) => { const y: number = xs[i]; void y; }); }
{ const xs = three(); xs.forEach((_, i, own) => { own.pop(); const y: number = xs[i]; void y; }); }
{ const xs = three(); xs.forEach(function own(_, i) { const y: number = xs[i]; void y; if (i === 0) own(0, 9, xs); }); }
{ const xs = three(), all: ((x: number, i: number) => void)[] = []; xs.forEach(all[0] = (_, i) => { const y: number = xs[i]; void y; }); all[0]?.(0, 9); }
{ const xs = three(); (xs as any).forEach = (f: (x: number, i: number) => void) => f(0, 9); xs.forEach((_, i) => { const y: number = xs[i]; void y; }); }
{ const xs = three(); for (const i of xs.keys()) { const y: number = xs[i]; void y; xs.length = 0; } }
{ let xs = three(); for (const i of xs.keys()) { const y: number = xs[i]; void y; xs = []; } }
{ const xs = three(); for (let i of xs.keys()) { i += 3; const y: number = xs[i]; void y; } }
{ const xs = three(); (xs as any).keys = () => [9]; for (const i of xs.keys()) { const y: number = xs[i]; void y; } }
{ const xs = three(); for (const [, i] of xs.entries()) { const y: number = xs[i]; void y; } }
{ const xs = three(); xs.forEach(async (_, i) => { await null; const y: number = xs[i]; void y; }); xs.length = 0; }
class Rows { of = three(); each(): void { this.of.forEach((_, i) => { const y: number = this.of[i]; void y; this.of = []; }); } }
new Rows().each();
class Sums { of = three(); gone(): number { this.of = []; return 0; } sum(): void { this.of.reduce((sum, _, i) => { const y: number = this.of[i]; return sum + y; }, this.gone()); } }
new Sums().sum();
export {};
