// open: 8:149, 9:139, 10:132, 11:178, 12:160
// What a function makes has not been there before it runs: but what the function around it made has, and so has what that one
// has stored something into first.
class A { t = "a"; }
class B { b = 1; }
class S { e: any = new A(); n: any = undefined; }
const out: any[] = [];
function byName(n: any): void { const s: any = new S(); s.n = n; const swap = (): void => { s.e = new B(); }; if (s.e instanceof A) { swap(); const q: A = s.e; out.push(q); } }
function handedOver(n: any): void { const s: any = new S(); s.n = n; if (s.e instanceof A) { [1].forEach(() => { s.e = new B(); }); const q: A = s.e; out.push(q); } }
function atOnce(n: any): void { const s: any = new S(); s.n = n; if (s.e instanceof A) { ((): void => { s.e = new B(); })(); const q: A = s.e; out.push(q); } }
function furtherIn(n: any): void { const s: any = new S(); s.n = n; const h = (): void => { const k = (): void => { s.e = new B(); }; k(); }; if (s.e instanceof A) { h(); const q: A = s.e; out.push(q); } }
function ofALiteral(n: any): void { const s: any = { e: new A() }; s.n = n; const swap = (): void => { s.e = new B(); }; if (s.e instanceof A) { swap(); const q: A = s.e; out.push(q); } }
// (what the function that is called has made itself is another one)
function ofItsOwn(n: any): void { const s: any = new S(); s.n = n; const other = (): void => { const z: any = new S(); z.n = n; z.e = new B(); }; if (s.e instanceof A) { other(); const q: A = s.e; out.push(q); } }
function another(n: any): void { const s: any = new S(), z: any = new S(); s.n = n; if (s.e instanceof A) { z.e = new B(); const q: A = s.e; out.push(q); } }
byName(1); handedOver(1); atOnce(1); furtherIn(1); ofALiteral(1); ofItsOwn(1); another(1);
