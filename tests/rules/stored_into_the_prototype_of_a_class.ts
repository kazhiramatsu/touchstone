// open: 6:27, 7:72, 8:54, 8:79, 9:79, 9:96, 9:111, 10:25, 10:62
// The prototype of a class is no instance of it: what is stored into it, its instances have all the same.
class P { declare k?: number; }
class C extends P { }
const out: any[] = [];
function byName(): void { P.prototype.k = 1; }
function called(c: C): void { if (c.k === undefined) { byName(); const q: undefined = c.k; out.push(q); } }
function here(c: C): void { if (c.k === undefined) { P.prototype.k = 1; const q: undefined = c.k; out.push(q); } }
function madeHere(): void { const c = new C(); if (c.k === undefined) { const p = P.prototype; p.k = 1; const q: undefined = c.k; out.push(q); } }
called(new C()); delete P.prototype.k; here(new C()); delete P.prototype.k; madeHere();
