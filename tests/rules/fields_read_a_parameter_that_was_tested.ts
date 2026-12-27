// open: 5:42, 5:64
// What a class in a branch gives its fields is worked out later: a parameter by which the function chooses is not what the test has said of it by then.
class A { v = 1; }
function by(k: string | number): A {
  if (typeof k === "string") { class K { f: string = k as any; static g: string = k as any; } k = 2; console.log(new K().f); return new A(); }
  return new A();
}
console.log(by("a").v);
