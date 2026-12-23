// no rule: 6:17
// (one object has the class itself, the other finds null in what it inherits from)
class A { a = "a"; }
const pick = (n: number): any => (n > 0 ? { K: A } : Object.create({ K: null }));
const o: any = pick(Math.random() - 2);
class D extends o.K { static m = 1; }
void D;
