// open: 5:11, 5:18, 6:11, 9:1, 11:7, 13:7, 13:20, 13:36
// in part: 8:7, 8:27, 9:1, 10:13, 10:28
// A later exec could call valueOf on the lastIndex, or a result could hold a value of the program: what is stored there has gone
// out.
class A { a = 1; valueOf(): number { asked = this; return 1; } }
class B { b = 2; }
let asked: any = new B();
const re = /a/g, m: any = re.exec("a");
re.lastIndex = new A() as any;
console.log(re.test("ba"), re.lastIndex);
const x: B = asked;
m.length = 2; m[1] = new B(); m.input = new B();
const y: A = m[1], z: A = m.input, w: A = m.slice()[1];
console.log(x instanceof A, y, z, w);
