// open: 3:11, 5:11, 6:11, 7:29, 8:7, 10:7, 11:7, 12:63, 13:133
// What a program makes from one of the library's prototypes has what the program puts there, and else what the library has.
class A { a = 1; }
class B { b = 1; }
class C { c = 1; }
class D { d = 1; }
const O = Object.prototype, P = Array.prototype;
const list: B = (() => { const l: any = Object.create(Array.prototype); l.push(new C()); return l[0]; })();
const kept = Object.create(P); kept.own = new A();
const own: A = kept.own instanceof A ? kept.own : new A();
const other: B = kept.own;
const plain: any = Object.create(O); plain.k = new C(); const k: A = plain.k;
const over: any = Object.create(P); over[0] = new D(); over.length = 1; let met: any; over.forEach((d: any) => { met = d; }); const each: A = met;
console.log(list, own, other, k, each);
