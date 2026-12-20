// no rule: 6:16
// The array of the arguments is the same under every name that the process has.
class A { a: string = "a"; }
class B { b: string = "b"; }
process.argv[2] = new B() as any;
const p: any = process, y: any = p.argv[2];
if (y instanceof B) { const z: A = y as any; console.log(z.a); }
