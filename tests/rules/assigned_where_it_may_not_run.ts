// open: 7:72, 8:103, 9:100, 10:114, 11:108, 12:83, 13:94, 14:91, 15:89, 16:102, 17:90
// What stands in for a missing part of a pattern or for a parameter, and the arguments and the index behind a `?.`, run in some cases only:
// so do the assignments in them.
class A { a = "a"; }
class H { k: any = undefined; }
const out: any[] = [];
function ofAParameter(x: any, y: any = (x = new A(), 1)): void { const q: A = x; out.push(q, y); }
function ofAPattern(o: any): void { let x: any = undefined; const { p = (x = new A(), 1) } = o; const q: A = x; out.push(q, p); }
function ofAnArray(o: any): void { let x: any = undefined; const [p = (x = new A(), 1)] = o; const q: A = x; out.push(q, p); }
function ofAnAssignment(o: any): void { let x: any = undefined, p: any; ({ k: p = (x = new A(), 1) } = o); const q: A = x; out.push(q, p); }
function ofAShortOne(o: any): void { let x: any = undefined, p: any; ({ p = (x = new A(), 1) } = o); const q: A = x; out.push(q, p); }
function ofACall(o: any): void { let x: any = undefined; o?.m(x = new A()); const q: A = x; out.push(q); }
function ofASpread(o: any): void { let x: any = undefined; o?.m(...(x = new A(), [])); const q: A = x; out.push(q); }
function ofAnIndex(o: any): void { let x: any = undefined; o?.[(x = new A(), "p")]; const q: A = x; out.push(q); }
function furtherOn(o: any): void { let x: any = undefined; o?.p.m(x = new A()).z; const q: A = x; out.push(q); }
function ofAProperty(o: any, h: H): void { "use strict"; h.k = undefined; o?.m(h.k = new A()); const q: A = h.k; out.push(q); }
function undefinedThere(o: any): void { let x: any = new A(); o?.m(x = undefined); const q: A = x; out.push(q); }
// (what comes to the same in both cases is that, and what is assigned in any case)
function ofBoth(o: any): void { let x: any = new A(); o?.m(x = new A()); const q: A = x; out.push(q); }
function afterwards(o: any): void { let x: any = undefined; o?.m(x = undefined); x = new A(); const q: A = x; out.push(q); }
function before(o: any): void { let x: any = undefined; (x = new A(), o)?.m(1); const q: A = x; out.push(q); }
function ofACallThatIsMade(o: any): void { let x: any = undefined; o.m(x = new A()); const q: A = x; out.push(q); }
const some = { p: { m: (z: any): any => ({ z }) }, k: 1, m: (...z: any[]): any => z };
for (const o of [some, undefined]) { ofACall(o); ofASpread(o); ofAnIndex(o); furtherOn(o); ofAProperty(o, new H()); undefinedThere(o); ofBoth(o); afterwards(o); before(o); }
for (const o of [some, {}]) { ofAPattern(o); ofAnAssignment(o); ofAShortOne(o); }
ofAParameter(undefined, 1); ofAParameter(undefined); ofAnArray([1]); ofAnArray([]); ofACallThatIsMade(some);
