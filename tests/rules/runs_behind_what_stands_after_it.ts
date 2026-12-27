// open: 8:14, 10:118, 11:117, 12:130, 13:152, 16:133, 17:131, 18:123, 19:89, 20:147, 21:147, 22:157, 23:77, 24:91, 25:112, 26:134, 32:69
// What stands in front runs behind in some places: what is assigned to where something is taken apart or gone through, what a `for` does
// at the end of a round, a static field in front of a name that is worked out, and `default` in front of a `case`.
class A { t = "a"; }
class B { b = 1; }
class S { e: any = new A(); }
const out: any[] = [];
function see(q: A): boolean { out.push(q); return true; }
function loud(s: any): boolean { s.e = new B(); return true; }
function throughOf(): void { "use strict"; const s: any = new S(); for (s.e of [(s.e = new A()), new B()]) { } const q: A = s.e; out.push(q); }
function throughIn(): void { "use strict"; const s: any = new S(); for (s.e in (s.e = new A(), { x: 1 })) { } const q: A = s.e; out.push(q); }
function throughAPattern(): void { "use strict"; const s: any = new S(); for ([s.e] of [[(s.e = new A())], [new B()]]) { } const q: A = s.e; out.push(q); }
function inTheBody(): void { "use strict"; const s: any = new S(); let k = 0; for (s.e of [new B(), new B()]) { if (k++) break; s.e = new A(); } const q: A = s.e; out.push(q); }
function atTheEnd(): void { const s: any = new S(); let k = 0; for (; k < 3; loud(s), see(s.e)) { k++; if (!(s.e instanceof A)) break; } }
function goingOn(): void { const s: any = new S(); let k = 0; for (; k < 3; loud(s), see(s.e)) { k++; if (s.e instanceof A) continue; return; } }
function takenApart(): void { "use strict"; const s: any = new S(); let x: any; [x = loud(s)] = [(s.e = new A(), undefined)]; const q: A = s.e; out.push(q, x); }
function taken(o: any): void { "use strict"; const s: any = new S(); let x: any; ({ a: x = loud(s) } = (s.e = new A(), o)); const q: A = s.e; out.push(q, x); }
function declared(o: any): void { "use strict"; const s: any = new S(); const { a = loud(s) } = (s.e = new A(), o); const q: A = s.e; out.push(q, a); }
function ofAParameter(s: any, { a = loud(s) }: any = (s.e = new A(), {})): void { const q: A = s.e; out.push(q, a); }
function ofAField(): void { "use strict"; const s: any = new S(); class K { static x = loud(s); static [(s.e = new A(), "k")](): void { } } const q: A = s.e; out.push(q, K); }
function ofABlock(): void { "use strict"; const s: any = new S(); class K { static { loud(s); } static [(s.e = new A(), "k")](): void { } } const q: A = s.e; out.push(q, K); }
function ofADefault(): void { "use strict"; const s: any = new S(); switch (2 as number) { default: loud(s); break; case (s.e = new A(), 1): break; } const q: A = s.e; out.push(q); }
function readInADefault(): void { "use strict"; const s: any = new S(); let q: A = new A(); [q = s.e] = [(s.e = new A(), loud(s), undefined)]; out.push(q); }
function readInADeclaration(o: any): void { "use strict"; const s: any = new S(); const { q = s.e }: { q?: A } = (s.e = new A(), loud(s), o); out.push(q); }
function readByDefault(): void { "use strict"; const s: any = new S(); switch (2 as number) { default: { const q: A = s.e; out.push(q); break; } case (s.e = new A(), loud(s), 1): break; } }
function whatIsAsked(): void { "use strict"; const s: any = new S(); let k = 0; while (loud(s), k < 2) { k++; s.e = new A(); } const q: A = s.e; out.push(q); }
// (what runs in front all the same)
function onlyBefore(): void { "use strict"; const s: any = new S(); for (const x of [loud(s), loud(s)]) { s.e = new A(); const q: A = s.e; out.push(q, x); } }
function statementsLast(n: number): void { "use strict"; const s: any = new S(); switch (n) { case (loud(s), 1): s.e = new A(); const q: A = s.e; out.push(q); break; case 2: break; } }
function begins(): void { const s: any = new S(); let k = 0; for (loud(s), s.e = new A(); k < 1; k++) { if (s.e instanceof A) { const q: A = s.e; out.push(q); } } }
// (and of a property's property)
function furtherIn(): void { const o: any = { s: new S() }, last = (q: A): void => { out.push(q); }; let k = 0; for (; o.s.e instanceof A; last(o.s.e)) { if (k++) o.s.e = new B(); } }
throughOf(); throughIn(); throughAPattern(); inTheBody(); atTheEnd(); goingOn(); takenApart(); taken({}); declared({}); ofAParameter(new S()); ofAField(); ofABlock(); ofADefault(); readInADefault(); readInADeclaration({}); readByDefault(); whatIsAsked();
onlyBefore(); statementsLast(1); begins(); furtherIn();
