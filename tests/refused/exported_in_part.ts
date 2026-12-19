// no rule: 4:5, 8:10
// One variable, and one function: TypeScript has a symbol for what is exported and another for what is not.
class A { a = "a"; }
var x = new A();
export var x = {} as unknown as A;
const got: A = x;
console.log(String(got.a));
function make(): A;
export default function make(): unknown { return {}; }
console.log(String((make() as A).a));
