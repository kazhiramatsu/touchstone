// no rule: 5:1
// The global object, cast to a class, is asked for that where it stands, as anything is. It goes there, and nothing is stored on it.
class A { a: any = "a"; }
const w: any = (globalThis as unknown as A).a; console.log(w);
(globalThis as any).kept = new A();
export { };
