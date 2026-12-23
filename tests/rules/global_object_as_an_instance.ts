// open: 4:16, 4:17
// The global object, cast to a class, is asked for that where it stands, as anything is. What is stored on it everything may have.
class A { a: any = "a"; }
const w: any = (globalThis as unknown as A).a; console.log(w);
(globalThis as any).kept = new A();
export { };
