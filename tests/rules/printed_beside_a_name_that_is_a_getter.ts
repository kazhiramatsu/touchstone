// open: 13:122
// What is a text, a number or a truth value however it comes out is printed as it is: Node asks nothing of it, though the class of its prototype
// might have another name each time.
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H();
class K { static get name(): string { h.p = undefined; return "K"; } }
if (h.p) { console.log("text"); const x: A = h.p; }
if (h.p) { console.log(typeof h, 1, true); const x: A = h.p; }
if (h.p) { console.log(`a${h.p.a}`, !h.p); const x: A = h.p; }
if (h.p) { console.log("%s", "text", 1 + h.p.a); const x: A = h.p; }
// (what a variable had before it was counted up or down is a number, and what it has later may be anything)
function counted(h: H): void { let n: any = 1; n++; if (h.p) { console.log(n++, --n); n = new K(); console.log(n); const x: A = h.p; console.log(typeof x); } }
counted(h);
export {};
