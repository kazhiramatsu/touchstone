// open: 5:7, 6:7, 10:9
// A constant can name the library's object. A local with the same name can do something quite different.
class A { a = 0; }
const math: any = Math, json: any = JSON, atomics: any = Atomics;
const value: A = math.pow(new class { valueOf() { return 3; } }(), 2);
const text: A = json.stringify({ toJSON() { return new A(); } });
console.log(value, text, math.tanh(1), atomics.isLockFree(new class { valueOf() { return 1; } }()));
function local(Math: any) {
  const m = Math;
  const x: A = m.pow();
  console.log(x);
}
local({ pow() { return ["x"]; } });
