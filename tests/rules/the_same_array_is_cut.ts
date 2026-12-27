// open: 5:5, 6:24, 7:41, 7:45, 7:112, 7:141, 7:146, 7:157, 9:18, 9:37, 10:90, 12:101, 14:192, 14:288, 16:36, 16:59, 16:63, 16:82, 16:162, 16:191, 16:196, 16:207, 19:1, 19:60, 19:64, 19:187, 21:12, 21:17, 21:77, 22:148, 22:164, 25:122, 27:161, 30:44, 30:64, 38:126, 40:138, 42:128, 44:72, 46:89, 48:81, 50:162, 50:178
// The array that a call takes from, puts into or cuts is the one that has been asked, by another name.
class A { t = "a"; }
const out: any[] = [];
let kept: A[] = [new A()];
function cut(): void { kept.pop(); }
function byAName(xs: A[]): void { const r = xs.slice(); kept = r; for (let i = 0; i < xs.length; i++) { cut(); r[i] = new A(); } for (const x of r) { const q: A = x; out.push(q); } }
byAName([new A(), new A(), new A(), new A()]);
function shorter(ys: any[]): void { ys.length = 0; }
function given(xs: A[]): void { for (let i = 0; i < xs.length; i++) { shorter(xs); const q: A = xs[i]!; out.push(q); } }
given([new A(), new A(), new A()]);
function inside(xs: A[], o: { p?: any }): void { o.p = xs; if (0 < xs.length) { shorter(o.p); const q: A = xs[0]!; out.push(q); } }
inside([new A(), new A(), new A()], {});
class Own { xs: A[] = [new A(), new A(), new A()]; cut(): void { const ys = this.xs; ys.length = 0; } swap(): void { this.xs = []; } one(): void { if (0 < this.xs.length) { this.cut(); const q: A = this.xs[0]!; out.push(q); } } two(): void { if (0 < this.xs.length) { this.swap(); const q: A = this.xs[0]!; out.push(q); } } }
new Own().one(); new Own().two();
function twice(xs: A[], d: number, up: A[]): void { const r = xs.slice(); if (d) up.pop(); for (let i = 0; i < xs.length; i++) { if (d < 1) twice(xs, d + 1, r); r[i] = new A(); } for (const x of r) { const q: A = x; out.push(q); } }
twice([new A(), new A(), new A()], 0, []);
// (it stands in something, a getter cuts it, and another length is made its own)
function visit(list: A[], d: number, up: any): A[] { const r = list.slice(); up.r = r; for (let i = 0; i < list.length; i++) { if (d > 0) { visit(list, d - 1, {}); up.r = r; } drop(up); r[i] = new A(); } return r; }
function drop(o: any): void { o.r.pop(); }
for (const x of visit([new A(), new A(), new A(), new A()], 1, {})) { const q: A = x; out.push(q); }
function longer(a: A[], b: A[]): void { b.length = 0; for (let i = 0; i < a.length; i++) b.push(new A()); grow(a); b.length = a.length; for (const x of b) { const q: A = x; out.push(q); } }
function grow(x: A[]): void { x.push(new A()); }
longer([new A(), new A(), new A()], []);
function longest(a: A[], b: A[]): void { if (b.length >= a.length) { grow(a); for (let i = 0; i < a.length; i++) { const q: A = b[i]!; out.push(q); } } }
longest([new A(), new A(), new A()], [new A(), new A(), new A()]);
function source(a: A[]): void { const r = a.slice(); grow(a); for (let i = 0; i < a.length; i++) r[i + 0] = new A(); for (let i = 0; i < a.length; i++) { const q: A = r[i]!; out.push(q); } }
source([new A(), new A(), new A()]);
class Kept { xs: A[] = [new A(), new A(), new A()]; zs: A[] = []; go(): void { for (let i = 0; i < this.xs.length; i++) { this.swap(); this.xs[i] = new A(); } } swap(): void { this.xs = this.zs; } }
const kt = new Kept(); kt.go(); for (const x of kt.xs) { const q: A = x; out.push(q); }
// (each way to make it longer, and each way to cut it)
function putAt(x: any, k: number): void { x[k] = new A(); }
function lessBits(x: any): void { x.length &= 0; }
class Puts { to(x: any): void { x[x.length + 1] = new A(); } }
class Pushes { to(x: any): void { x.push(new A()); } }
class Cutter { to(x: any): void { x.pop(); } }
class Lets { to(_x: any): void { } }
function byIndex(a: A[], b: A[]): void { if (b.length >= a.length) { putAt(a, 4); for (let i = 0; i < a.length; i++) { const q: A = b[i]!; out.push(q); } } }
byIndex([new A()], [new A()]);
function byOneOf(a: A[], b: A[], o: Puts | Lets): void { if (b.length >= a.length) { o.to(a); for (let i = 0; i < a.length; i++) { const q: A = b[i]!; out.push(q); } } }
byOneOf([new A()], [new A()], Math.random() < 2 ? new Puts() : new Lets());
function byAny(a: A[], b: A[], o: any): void { if (b.length >= a.length) { o.to(a); for (let i = 0; i < a.length; i++) { const q: A = b[i]!; out.push(q); } } }
byAny([new A()], [new A()], new Pushes());
function byBits(a: A[]): void { if (0 < a.length) { lessBits(a); const q: A = a[0]!; out.push(q); } }
byBits([new A()]);
function byACutter(a: A[], o: Cutter | Lets): void { if (0 < a.length) { o.to(a); const q: A = a[0]!; out.push(q); } }
byACutter([new A()], Math.random() < 2 ? new Cutter() : new Lets());
function byAnyCutter(a: A[], o: any): void { if (0 < a.length) { o.to(a); const q: A = a[0]!; out.push(q); } }
byAnyCutter([new A()], new Cutter());
function ahead(a: A[], by: A[]): void { const r = a.slice(); by.push(new A(), new A()); for (let i = 0; i < a.length; i++) if (i > 1) r[i] = new A(); for (const x of r) { const q: A = x; out.push(q); } }
const both = [new A()]; ahead(both, both);
