// open: 8:154, 9:177, 10:159, 11:157, 12:190, 13:172, 14:166
// What stands behind an `&&` has not run where it is left out, nor has the other branch of an `if`: but in the rounds of a loop before this
// one it may have.
class A { t = "a"; }
class B { b = 1; }
class S { e: any = new A(); }
const out: any[] = [];
function asked(): void { "use strict"; const s: any = new S(); s.e = new A(); let k = 0; while (k++ < 2 && (s.e = new B(), s.e !== undefined)) { } const q: A = s.e; out.push(q); }
function askedAtTheEnd(): void { "use strict"; const s: any = new S(); let k = 0; if (s.e instanceof A) { do { k++; } while (k < 2 && (s.e = new B(), s.e instanceof B)); const q: A = s.e; out.push(q); } }
function askedInAFor(): void { "use strict"; const s: any = new S(); s.e = new A(); for (let k = 0; k++ < 2 && (s.e = new B(), s.e !== undefined);) { } const q: A = s.e; out.push(q); }
function otherwise(): void { "use strict"; const s: any = new S(); s.e = new A(); let k = 0; while (true) { if (k++ < 2) s.e = new B(); else break; } const q: A = s.e; out.push(q); }
function further(): void { "use strict"; const s: any = new S(); s.e = new A(); L: for (const x of [1, 2]) { for (const y of [1, 2]) { if (x + y < 3) s.e = new B(); else break L; } } const q: A = s.e; out.push(q); }
function thrown(): void { "use strict"; const s: any = new S(); s.e = new A(); let k = 0; try { while (true) { if (k++ < 2) s.e = new B(); else throw 1; } } catch { const q: A = s.e; out.push(q); } }
function byACase(): void { "use strict"; const s: any = new S(); s.e = new A(); for (const x of [1, 2]) { switch (x) { case 1: s.e = new B(); break; case 2: { const q: A = s.e; out.push(q); return; } } } }
// (not where there is no other round, nor what has been known since this one began)
function noLoop(k: number): void { "use strict"; const s: any = new S(); s.e = new A(); if (k > 1 && (s.e = new B(), s.e !== undefined)) return; const q: A = s.e; out.push(q); }
function left(): void { "use strict"; const s: any = new S(); s.e = new A(); let k = 0; while (true) { if (k++ > 9) { s.e = new B(); return; } else break; } const q: A = s.e; out.push(q); }
function eachRound(): void { "use strict"; const s: any = new S(); let k = 0; while (true) { s.e = new A(); if (k++ < 2) s.e = new B(); else break; } const q: A = s.e; out.push(q); }
asked(); askedAtTheEnd(); askedInAFor(); otherwise(); further(); thrown(); byACase(); noLoop(1); left(); eachRound();
