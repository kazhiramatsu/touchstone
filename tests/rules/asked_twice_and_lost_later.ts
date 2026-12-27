// open: 9:139
// The same is asked of a property at two places, and then it is deleted: each of the two is asked again, and not the first alone.
class A { }
const out: any[] = [];
class X { k: any = new A(); }
class P { }
function drop(o: any): void { delete o.k; }
function away(o: any, _by: any): void { drop(o); }
function twice(_x: P, o: any): void { if (o.k instanceof A) if (o.k instanceof A) { out.push(1); } away(o, (_z: any): void => { }); const q: A = o.k; out.push(q); }
twice(new P(), new X());
