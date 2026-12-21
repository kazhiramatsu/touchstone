// no rule: 5:1, 6:1
// A later exec could call valueOf on the lastIndex, or a result could hold a value of the program.
class A { valueOf() { return 1; } }
const re = /a/g, m: any = re.exec("a");
re.lastIndex = new A() as any;
m.length = new A();
