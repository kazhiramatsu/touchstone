// open: 3:11, 6:31, 6:51
// What a namespace exports is asked for by the namespace's name too, where nobody takes it for the global object.
class A { a = "a"; }
namespace N { export const g: any = globalThis; }
(globalThis as any).kept = new A();
const n: any = N; console.log(N.g.kept, n.g.kept, N.g["ke" + "pt"]);
export { };
