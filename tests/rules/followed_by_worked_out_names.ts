// What a trap gives from outside is what the program finds there, and not one of the methods that every object has.
class A { a = 1; }
const used = (...xs: any[]): number => xs.length;
const handed: any = new Proxy({} as any, { get: (): any => JSON.parse("[1]") }), o: any = { a: 1 };
used(handed["x" + ""], handed.y, o["to" + "String"]);
const held: any = new Proxy({ a: new A() } as any, {}), a: A = held.a;
used(a);
// (a getter that only a name that is worked out finds runs for the proxy)
const up: any = { get me(): any { const n: any = this; used(n); return n; } };
const below: any = new Proxy(Object.create(up) as any, {}); used(below["m" + "e"] === below);
