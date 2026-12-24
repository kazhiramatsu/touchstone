// open: 9:7
// (what a function has under numbers, where no number is written out)
class A { a = "a"; }
class G { g = "g"; }
function F(this: any) { }
class D extends (F as any) { }
const f: any = F, d: any = D, n = Math.random();
f[n] = new G();
const x: A = d[n];
console.log(x !== undefined);
