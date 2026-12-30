// open: 3:82, 4:100, 5:107, 6:80, 7:93, 8:111, 9:142, 10:96, 10:222, 11:130, 12:93, 13:83, 14:104, 16:98, 17:174, 18:130, 19:119, 20:143, 21:127, 22:111, 23:98, 24:97, 25:117
// What may be left out has not been done for sure: nothing is known behind it that is not so either way (src/ranges.ts).
function asLong(xs: number[]): number { const k = new Array(xs.push(1)).fill(0), n: number = xs[1]; return k.length + (n ?? 0); }
function asLongFrom(xs: number[]): number { const k = Array.from({ length: xs.push(1) }, () => 0), n: number = xs[1]; return k.length + (n ?? 0); }
function askedOfNothing(xs: number[], o?: { f(n: number): number }): number { const k = o?.f(xs.push(1)), n: number = xs[xs.length >> 1]; return (k ?? 0) + (n ?? 0); }
function ifMissing(xs: number[], o?: number): number { o ??= xs.push(1); const n: number = xs[xs.length >> 1]; return o + (n ?? 0); }
function byDefault(xs: number[], o: { a?: number }): number { const { a = xs.push(1) } = o, n: number = xs[xs.length >> 1]; return a + (n ?? 0); }
function byDefaultLater(xs: number[], o: { a?: number }): number { let a = 0; ({ a = xs.push(1) } = o); const n: number = xs[xs.length >> 1]; return a + (n ?? 0); }
function brokenOffFirst(xs: number[], o: number): number { switch (o) { case 1: break; case xs.push(1): return 0; default: return 0; } const n: number = xs[xs.length >> 1]; return n ?? 0; }
function onTheFirst(xs: number[], o: number): number { let i = 0; switch (o) { case 1: { const n: number = xs[xs.length >> 1]; return n ?? 0; } case xs.push(1) + (i = 9): return 0; } const n: number = xs[xs.length >> 1], m: number = xs[i]; return n + (m ?? 0); }
function inTheNameOfOne(xs: number[]): number { if (!xs.length) return 0; let i = 0; class K { static [`a${i = 9}`] = 1; } const n: number = xs[i]; return (n ?? 0) + Object.keys(K).length; }
function itself(xs: number[]): number { if (!xs.length) return 0; let i = 0; i ||= 9; const n: number = xs[i]; return n ?? 0; }
function insteadOf(xs: number[], o?: number): number { const k = o ?? xs.push(1), n: number = xs[xs.length >> 1]; return k + (n ?? 0); }
function fromAbove(xs: number[], o: number): number { switch (o) { case 1: xs.push(1); case 2: { const n: number = xs[xs.length >> 1]; return n ?? 0; } } return 0; }
function afterAll(xs: number[], o: number): number { switch (o) { case 1: case xs.push(1): return 0; default: { const n: number = xs[xs.length >> 1]; return n; } } }
function inATuple(xs: number[], o: [number?]): number { let a = 0; ([a = xs.push(1)] = o); const n: number = xs[xs.length >> 1]; return a + (n ?? 0); }
function eachTime(xs: number[]): number { if (!xs.length) return 0; let i = 0, r = 0; const ys = [1]; for ([ys[i = 0], i] of [[1, 9], [2, 8]] as [number, number][]) { const n: number = xs[i]; r += n ?? 0; } return r; }
function putBehindIt(xs: number[]): number { if (!xs.length) return 0; let i = 0; const ys = [1]; [ys[i = 0], i] = [1, 9]; const n: number = xs[i]; return n ?? 0; }
function furtherDown(xs: number[], o?: { p: { q(n: number): number }[] }): number { const k = o?.p[xs.push(1)]?.q(1), n: number = xs[xs.length >> 1]; return (k ?? 0) + (n ?? 0); }
function inAClass(xs: number[], g: (t: TemplateStringsArray, n: number) => number): number { class K { static [`a${xs.push(1)}`] = 1; } const n: number = xs[xs.length >> 1]; return n + Object.keys(K).length; }
function oneOfTwo(xs: number[], c: boolean): number { const k = c && xs.push(1), j = c || xs.push(2), m = c ? xs.push(1) : 0, n: number = xs[xs.length >> 1]; return (n ?? 0) + (k ? 1 : 0) + (j ? 1 : 0) + m; }
function thrownBefore(xs: number[], c: boolean): number { try { if (c) throw 1; xs.push(1); } catch { } const n: number = xs[xs.length >> 1]; return n ?? 0; }
function jumpedOver(xs: number[], c: boolean): number { a: { if (c) break a; xs.push(1); } const n: number = xs[xs.length >> 1]; return n ?? 0; }
function noneOfThem(xs: number[], ys: number[]): number { for (const y of ys) xs.push(y); const n: number = xs[xs.length >> 1]; return n ?? 0; }
function onceMore(xs: number[], c: number): number { do { if (c > 1) continue; xs.push(1); } while (c++ < 0); const n: number = xs[xs.length >> 1]; return n ?? 0; }
function askedOnce(xs: number[], c: number): number { for (; c > xs.push(1); ) c--; const n: number = xs[xs.length >> 1]; return n; }
console.log(asLong([]), asLong([1]));
console.log(asLongFrom([]), asLongFrom([1]));
console.log(askedOfNothing([]), askedOfNothing([1]));
console.log(ifMissing([], 1), ifMissing([1]));
console.log(byDefault([], { a: 1 }), byDefault([1], {}));
console.log(byDefaultLater([], { a: 1 }), byDefaultLater([1], {}));
console.log(brokenOffFirst([], 1), brokenOffFirst([1], 1));
console.log(onTheFirst([], 1), onTheFirst([], 2));
console.log(inTheNameOfOne([1]), itself([1]), insteadOf([], 1), insteadOf([]), fromAbove([], 1), fromAbove([], 2));
console.log(afterAll([], 2), afterAll([1], 1));
console.log(inATuple([], [1]), inATuple([1], []));
console.log(eachTime([1]));
if (putBehindIt([1]) > 5) throw 1;
console.log(furtherDown([]), furtherDown([1]));
console.log(inAClass([], () => 1));
console.log(oneOfTwo([], false), oneOfTwo([], true));
console.log(thrownBefore([], false), thrownBefore([], true));
console.log(jumpedOver([], false), jumpedOver([], true));
console.log(noneOfThem([], []), noneOfThem([], [1]));
console.log(onceMore([], 0), onceMore([], 3));
console.log(askedOnce([], 0), askedOnce([], 3));
export {};
