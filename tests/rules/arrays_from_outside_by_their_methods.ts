// open: 4:11, 5:16, 7:7, 8:13
// in part: 5:16
// What comes from outside is asked by the name alone, and not as if it were an array of the program's (which takes no accessor here).
class A { a = 1; }
const r: any = /b/.exec("abc")!.slice(0);
Object.defineProperty(r, "first", { get: () => new A() });
const x: A = r.first;
console.log(x.a);
