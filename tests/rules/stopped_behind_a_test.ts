// open: 7:1, 8:1, 9:38
// first: 7:1, 8:1
// (under `--first` a value stops at the result of the function, wherever it has been tested before)
class A { k = 1; }
class B { b = 1; }
const a = new A(), all: [string, any][] = [["a", "s"], ["b", a]];
function f(x: any): A { if (x instanceof B) return a; return x; }
function g(x: any): A { switch (true) { case x: return a; } return x ? x : a; }
for (const [, v] of all) console.log([f(v), g(v)].length);
export {};
