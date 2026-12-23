// open: 5:56, 7:41, 7:71
// (what makes no proxy throws)
class A { a = 1; }
class B { b = 2; }
try { const p: any = (Proxy.revocable as any)(); const x: A = p; } catch { }
// @ts-ignore
try { const p: any = new Proxy(); const x: A = p; } catch (e) { const x: A = new B() as any; }
