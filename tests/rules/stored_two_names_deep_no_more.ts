// open: 4:1, 4:71, 5:1, 5:78, 6:1, 6:81, 7:1, 7:70, 8:1, 8:77, 9:1, 9:67, 10:1, 10:67, 11:1, 11:52, 12:94, 13:1, 13:73, 14:1, 14:104, 16:86
// And no longer, once the one or the other property is another, or where it was so before the store was done.
type Of = { p: { c?: any } };
function emptied(o: Of): number { o.p.c = 1; o.p.c = undefined; const x: number = o.p.c; return x; }
function replaced(o: Of, q: { c?: any }): number { o.p.c = 1; o.p = q; const x: number = o.p.c; return x; }
function meanwhile(o: Of, q: { c?: any }): number { o.p.c = (o.p = q, 1); const x: number = o.p.c; return x; }
function called(o: Of, g: () => number): number { o.p.c = g(); const x: number = o.p.c; return x; }
function named(o: Of, q: { c?: any }): number { o.p.c = 1; q.c = "s"; const x: number = o.p.c; return x; }
function above(o: Of, q: Of): number { o.p.c = 1; q.p = {}; const x: number = o.p.c; return x; }
function assigned(o: Of, q: Of): number { o.p.c = 1; o = q; const x: number = o.p.c; return x; }
function itself(o: any): number { o.p.p = 1; const x: number = o.p.p; return x; }
function turned(o: Of): number { let t = 0; for (let i = 0; i < 3; i++) { if (i > 0) { const x: number = o.p.c; t += x; } o.p.c = 1; if (i === 1) o.p = {}; } return t; }
function sometimes(o: Of, b: boolean): number { if (b) o.p.c = 1; const x: number = o.p.c; return x; }
function told(o: Of, q: { c?: any }): number { if (typeof o.p.c !== "number") return 0; o.p = q; const x: number = o.p.c; return x; }
class O { p: any = { c: 1 }; }
function asked(o: any): number { o = new O(); if (typeof o.p.c === "number") { const x: string = o.p.c; void x; } return 1; }
const it: Of = { p: {} }, one: Of = { p: {} }, two: Of = { p: {} }, self: any = { q: 1 }; self.p = self;
console.log(emptied({ p: {} }), replaced({ p: {} }, {}), meanwhile({ p: {} }, {}), called(it, () => { it.p = {}; return 1; }), named(one, one.p));
console.log(above(two, two), assigned({ p: {} }, { p: {} }), sometimes({ p: {} }, false), turned({ p: {} }), told({ p: { c: 1 } }, {}));
console.log(asked(1)); try { console.log(itself(self)); } catch (e) { console.log(String(e)); }
export {};
