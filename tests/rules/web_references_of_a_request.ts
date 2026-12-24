// open: 4:11, 4:18, 6:47, 7:7
// (a signal is no plain thing: a request may keep it, and asks it for its text where it is none)
class A { a = 1; }
class B { b = 2; toString(): string { asked = this; return "b"; } }
let asked: any = new A();
try { new Request("https://example.invalid/", { signal: new B() } as any); } catch { }
const x: A = asked;
