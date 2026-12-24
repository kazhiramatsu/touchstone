// open: 7:26, 8:36, 9:7, 9:36
// Where Node takes a number or a text and gets something else it says what that is, and asks its class for its name.
class A { a: string = "a"; }
class B { b: string = "b"; }
let e: A | B = new A();
class C { static get name(): string { e = new B(); return "C"; } }
try { process.exitCode = new C() as unknown as number; } catch { }
try { new TextEncoder().encodeInto(new C() as unknown as string, new Uint8Array(4)); } catch { }
const x: A = e as any; console.log(x.a);
