// open: 5:14, 22:45, 23:59, 23:111, 25:60, 26:65, 27:60, 29:75, 30:63, 31:84, 32:64, 33:51, 34:58, 35:64, 37:58, 38:57, 39:70, 40:82, 41:51, 42:70
// `xs[i - 1]` is there where i is an index and none below 1: because nothing else is put into it, or because that has been asked.
const xs = [3, 4, 5];
let sum = 0;
const add = (n: number): void => { sum += n; };
for (let i = 1; i < xs.length; i++) { const v: number = xs[i - 1]; add(v); }
for (let i = 1; i <= xs.length; i++) { const v: number = xs[i - 1]; add(v); }
for (let i = 0; i < xs.length; i++) { if (i > 0) { const v: number = xs[i - 1]; add(v); } if (i !== 0) { const v: number = xs[i - 1]; add(v); } if (i) { const v: number = xs[i - 1]; add(v); } if (i === 2) { const v: number = xs[i - 2]; add(v); } }
for (let i = 2; i < xs.length; i += 2) { const v: number = xs[i - 2]; add(v); }
const last = xs.length - 1;
if (last > 0) { const v: number = xs[last - 1]; add(v); }
// one that is counted down where it is asked
for (let i = xs.length; i-- > 0;) { const v: number = xs[i]; add(v); }
{ let i = xs.length; while (--i >= 0) { const v: number = xs[i]; add(v); } }
// and what can give nothing but whole numbers from 0 on
{ const at = Math.floor(xs.length / 2); if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.max(0, xs.length - 5); if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.min(xs.length, 1); if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.random() * 9 >>> 1; if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.random() * 9 & 3; if (at < xs.length) { const v: number = xs[at]; add(v); } }
// too much is taken away
for (let i = 1; i < xs.length; i++) { const v: number = xs[i - 2]; add(v); }
for (let i = 0; i < xs.length; i++) { if (i >= 0) { const v: number = xs[i - 1]; add(v); } if (i > 0) { const v: number = xs[i - 2]; add(v); } }
// `i !== 0` says nothing of -1, nor of 0.5
{ const before = [7].length - 2; if (before !== 0) { const v: number = [7, 8][before]; add(v); } }
for (let i = xs.length - 1; i > -9; i--) { if (i !== 0) { const v: number = xs[i - 1]; add(v); } }
for (let i = 0.5; i < xs.length; i++) { if (i > 0) { const v: number = xs[i - 1]; add(v); } }
// what has been asked is not so any more
for (let i = 1; i < xs.length; i++) { if (sum > 0 && i > 1) i -= 2; const v: number = xs[i - 1]; add(v); if (sum > 90) break; sum += 50; i += 2; }
for (let i = 0; i < xs.length; i++) { if (i > 0) { i--; const v: number = xs[i - 1]; add(v); i++; } }
{ const ys = [1, 2, 3]; for (let i = 1; i < ys.length; i++) { ys.length = 0; const v: number = ys[i - 1]; add(v); } }
{ let i = xs.length; if (i > 0) { i--; if (sum > 0) i--; const v: number = xs[i - 1]; add(v); } }
{ let i = xs.length; while (i-- > 0) { i--; const v: number = xs[i]; add(v); } }
{ let i = xs.length; while (i-- > 0 && i-- > -5) { const v: number = xs[i]; add(v); } }
{ let i = xs.length, n = 9; while (i-- > 0 || n-- > 0) { const v: number = xs[i]; add(v); } }
// what may be a fraction, or below 0
{ const n = Math.min(xs.length, 2.5); if (n > 0) { const v: number = xs[n - 1]; add(v); } }
{ const at = xs.length / 2; if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.floor(-xs.length / 2); if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.max(xs.length - 4, xs.length - 5); if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = -1 & -4; if (at < xs.length) { const v: number = xs[at]; add(v); } }
{ const at = Math.min(xs.length - 5, 1); if (at < xs.length) { const v: number = xs[at]; add(v); } }
export {};
