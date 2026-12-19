// no rule: 5:7, 8:24, 9:10
// What has one of these names is not the same variable in everything that makes JavaScript of TypeScript.
class A { a = "a"; }
namespace_: {
const Infinity = new A() as unknown as number;
console.log(String((Infinity as unknown as A).a));
}
function f(x: unknown, undefined: A): boolean { return x === undefined; }
function NaN(): void { }
void f; void NaN;
