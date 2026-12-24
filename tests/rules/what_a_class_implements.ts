// open: 4:7, 4:42, 4:42
interface I { m(x: number): string }
class C implements I { m(_x: number): any { return 5; } }
const i: I = new C(); console.log(typeof i.m(1));
