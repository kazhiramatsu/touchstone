// open: 5:15, 5:129, 7:3, 7:45, 7:47, 8:9, 8:19, 8:29, 8:41, 8:50, 10:16, 12:15, 12:15, 12:40, 12:48, 12:48, 12:81, 12:81, 12:81, 15:49, 15:72, 16:13, 16:13, 16:20, 16:20
// What one part of a namespace exports another one reads by its name alone.
// Node's own translation does otherwise: TypeScript writes `N.f`, and there nothing is called so, and the read throws.
class A { a = 1; } class B { b = 1; }
namespace N { export function f(x: any): A { return x; } export const v: any = new B(); export let w: any = 1; export class K { k: A = v; } export namespace In { export const z: any = 2; } }
namespace N {
  export function twice(x: any): A { return f(f(x)); }
  const b: B = v, a: A = v, one: 1 = w, two: 1 = In.z, k: K = new K() as any;
  console.log(b, a, one, two, k);
  export const o = { f };
}
const r1: B = N.twice(new B()) as any, r2: A = N.twice(new B()) as any, r3: B = N.o.f(new B()) as any;
console.log(r1, r2, r3);
namespace O { export namespace P { export const v: any = new B(); } }
namespace O { export namespace P { export const b: B = v; export const a: A = v; } }
console.log(O.P.b, O.P.a);
export { };
