// no rule: 7:20, 7:72, 7:131, 9:1, 11:1, 13:1
// What a trap gives may be what every array inherits from: whoever has asked the proxy has that, and no thing of the library's that nobody
// else finds.
class A { a = 1; }
class B { b = 1; }
const lists: any = Object.getPrototypeOf([]);
const asked: any = new Proxy({ }, { get: () => lists }), called: any = new Proxy(() => { }, { apply: () => lists }), under: any = new Proxy({ it: { is: lists } }, { });
{
asked.foo[0] = new B();
}
called()[1] = new B();
{
under.it.is[2] = new B();
}
const x: A = ([] as any)[0], y: A = ([] as any)[1], z: A = ([] as any)[2];
console.log(x, y, z);
