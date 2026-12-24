// open: 3:11, 4:16, 4:16, 6:7, 7:13
// What comes from outside is asked by the name alone, and not as if it were an array of the program's (which takes no accessor here).
class A { a = 1; }
const r: any = /b/.exec("abc")!.slice(0);
Object.defineProperty(r, "first", { get: () => new A() });
const x: A = r.first;
console.log(x.a);
