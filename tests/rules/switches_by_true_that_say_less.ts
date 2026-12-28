// open: 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:13
// What is not `true` may be truthy, and then no case has said that it is not.
class A { k = 1; }
const a = new A();
function f(x: any): A { switch (true) { case x: return a; } return x ? x : a; }
function g(x: any): undefined { switch (true) { case x: return undefined; } return x; }
function h(x: any, o: any): undefined { switch (true) { case x !== undefined && o.n: return undefined; } return x; }
function either(x: any, o: any): undefined { switch (true) { case o.n || x !== undefined: return undefined; } return x; }
function called(x: any, o: any): undefined { const has = o.has(x) && x !== undefined; switch (true) { case has: return undefined; } return x; }
function later(x: any): A { switch (true) { case x instanceof A: break; case x === 1: x = a; } return x; }
function assigned(x: any): A { switch (true) { case x === undefined: return a; case (x = undefined, false): return a; } return x; }
function through(x: any): A { switch (true) { case x === 5: case x instanceof A: return x; } return a; }
console.log([f("s"), f(true), g(1), h(2, { n: 1 }), either(3, { n: 1 }), called(4, { has: () => 1 }), later(1), later(6), assigned(a), through(5), through(a)].join());
export {};
