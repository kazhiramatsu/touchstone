// open: 4:11, 5:26, 7:7, 8:13
// in part: 5:7, 5:26
// What comes from outside is asked by the name alone, and not as if it were an array of the program's (which takes no accessor here).
class A { a = 1; }
const re = /b/, r: any = re.exec("abc")!.slice(0);
Object.defineProperty(r, "first", { get: () => new A() });
const x: A = r.first;
console.log(x.a);
