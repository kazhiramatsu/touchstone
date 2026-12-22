// open: 10:7
// What stands before a store in the text runs after it in the next round: an instance is read when its class's prototype has got
// nothing yet, and finds later what it was given under a name that is worked out. (Nothing else here may give a prototype
// anything: whoever looked for it would look again for that, and a prover that forgets the one would go unseen.)
class A { a = 1; }
class B { b = 2; }
class Q { }
let got: any = new A();
for (let i = 0; i < 2; i++) if (i === 1) got = (new Q() as any).other; else (Q.prototype as any)["other".slice(i)] = new B();
const a: A = got;
console.log(a);
