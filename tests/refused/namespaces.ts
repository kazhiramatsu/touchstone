// no rule: 4:28, 4:57, 6:27, 6:31, 7:27, 8:3, 9:1, 10:55, 10:76, 11:71, 12:31, 13:26, 14:34, 15:1, 16:2, 17:66, 18:15
// What TypeScript and Node write differently for a namespace, or what is not followed.
class A { a = "a"; } const from: any = [new A()];
namespace N { export const [first] = from; export const { length } = from; }                 // read by a number, or as an iterator does
namespace N { export let x: any = 1, y: any = 2; }
namespace N { console.log(x); x = 2; { const y = 1; console.log(y); } }                       // another declaration's: N.x, and a bare name
namespace N { console.log(y); }
{ namespace Block { export let x: any = 1; } console.log(Block.x); }                          // a `let`, and a `var`
namespace Same { export const Same: any = 1; console.log(Same); }
namespace F { export function f(): any { return 1; } (f as any) = () => 2; f(); }
namespace G { export function g(): any { return 1; } } namespace G { (g as any) = 1; }
namespace L { let a: any = 1; export { a }; }
namespace P { export let __proto__: any = new A(); }
namespace U { console.log(typeof arguments); }
import Al = N.x; console.log(Al);
(N as any) = 1;
namespace M { export let m: any = 1; } namespace M { console.log(m); }                        // (nothing at all is called `m` in Node's)
namespace V { export default function d(): any { } }
export { };
