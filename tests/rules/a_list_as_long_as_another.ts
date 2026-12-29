// open: 17:121, 18:102, 19:100, 20:105, 21:84, 22:119, 23:120, 24:85, 25:101, 26:120, 27:125, 28:90, 28:136, 29:63, 29:111, 30:119, 31:143, 32:140, 33:132, 34:144, 35:130, 36:157, 37:172
// What makes a list says how long it is: as long as the one that it is made of (`map`, `[...xs]`, `Array.from`), or as long as it is told to be
// (`new Array(n + 1).fill(0)`). An index of the one is one of the other, until something is put into the one, or taken out of the other.
const three = (): number[] => [1, 2, 3], few = (): boolean => Math.random() < 0.5;
{ const xs = three(), ys = xs.map((x) => x + 1); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } for (let i = 0; i < ys.length; i++) { const x: number = xs[i]; void x; } }
{ const xs = three(), ys = [...xs]; for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } for (let i = 0; i < ys.length; i++) { const x: number = xs[i]; void x; } }
{ const xs = three(), ys = [0, ...xs, 1]; for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = Array.from(xs, (x) => x + 1), zs = xs.toSorted((a, b) => a - b); for (let i = 0; i < xs.length; i++) { const y: number = ys[i], z: number = zs[i]; void (y + z); } }
{ const xs = three(), ys = new Array<number>(xs.length).fill(0), zs = Array.from({ length: xs.length }, () => 0); for (let i = 0; i < xs.length; i++) { const y: number = ys[i], z: number = zs[i]; void (y + z); } }
const table = (n: number): void => { const of = new Array<number>(n + 1).fill(0); for (let i = 1; i <= n; i++) { const y: number = of[i], z: number = of[i - 1]; void (y + z); } };
const counted = (n: number): void => { const of = new Array<number>(n).fill(0); for (let i = 0; i < n; i++) { const y: number = of[i]; void y; } for (let i = n - 1; i >= 0; i--) { const y: number = of[i]; void y; } };
const numbers = (n: number): void => { const of = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 0; i <= n; i++) { const y: number = of[i]; void y; } };
{ const of = new Array<number>(26).fill(0); const y: number = of[0], z: number = of[25]; void (y + z); }
{ const xs = three(), ys: number[] = []; for (const x of xs) { const y = x + 1; if (y > 3) void y; ys.push(y); } for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys: number[] = []; for (const [i, x] of xs.entries()) ys.push(x + i); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
// (and these are not as long, or no longer)
{ const xs = three(), ys = xs.map((x) => (xs.length < 9 ? xs.push(x) : x)); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = xs.map((x) => x); xs.push(1); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = xs.map((x) => x); ys.pop(); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = [...xs, xs.push(9), xs.push(9)]; for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = [...xs, 1]; for (let i = 0; i < ys.length; i++) { const x: number = xs[i]; void x; } }
{ const xs = three(), ys = new Array<number>(xs.length).fill(xs.push(9)); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys = Array.from({ length: xs.length + 1 }, () => 0); for (let i = 0; i < ys.length; i++) { const x: number = xs[i]; void x; } }
{ const xs = three(), ys = xs.slice(1); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const n = three().length, of = new Array<number>(n).fill(0); for (let i = 0; i <= n; i++) { const y: number = of[i]; void y; } }
const part = (n: number): void => { const of = Array.from({ length: n }, () => 0); for (let i = 0; i < n; i++) { const y: number = of[i]; void y; } };
const after = (n: number): void => { const of = Array.from({ length: n + 1 }, () => 0); for (let i = 0; i < n; i++) { const y: number = of[i + 1]; void y; } };
const little = (n: number): void => { const of = new Array<number>(n + 1).fill(0); const y: number = of[n]; void y; if (n > 0) { const z: number = of[n - 1]; void z; } };
const text = (n: any): void => { const of = new Array<number>(n).fill(0); for (let i = 0; i < n; i++) { const y: number = of[i]; void y; } };
const more = (n: number): void => { const of = new Array<number>(n).fill(0); n++; for (let i = 0; i < n; i++) { const y: number = of[i]; void y; } };
{ const xs = three(), ys: number[] = []; for (const x of xs) { if (x > 2) continue; ys.push(x); } for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys: number[] = []; for (const x of xs) { ys.push(x); if (few()) break; } for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys: number[] = []; for (const x of xs) { ys.push(x); ys.pop(); } for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys: number[] = []; for (const x of xs) ys.push(...[x].filter((z) => z > 2)); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const xs = three(), ys: number[] = []; for (const x of xs) ys.push(x); xs.push(3); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
{ const o = { of: three() }, ys: number[] = []; for (const x of o.of) { ys.push(x); o.of = [1, 2, 3, 4, 5]; } for (let i = 0; i < o.of.length; i++) { const y: number = ys[i]; void y; } }
{ const Array = (n: number) => ({ fill: (x: number): number[] => [n, x] }); const xs = three(), ys = Array(xs.length).fill(0); for (let i = 0; i < xs.length; i++) { const y: number = ys[i]; void y; } }
table(3); counted(3); numbers(3); part(2.5); after(2.5); little(1e-17); text("3"); more(3);
export {};
