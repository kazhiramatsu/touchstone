// open: 4:11, 5:11, 6:75, 7:95
// What a trap gives comes out of the proxy, whoever asks, and nothing else has gone out here.
class A { a = 1; }
class B { b = 2; }
class C { c = 3; }
const p: any = new Proxy({ } as any, { get(): any { return new B(); } }), x1: A = p.any;
const f: any = new Proxy(function (): void { } as any, { apply(): any { return new C(); } }), x2: A = f();
console.log(x1, x2);
