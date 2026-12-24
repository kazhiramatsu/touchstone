// open: 6:9, 6:20, 8:9, 8:19, 13:60, 18:61, 20:7, 24:61, 27:44
// `function f` and `var f` in one function are one variable, which TypeScript calls an error: it is the function until the `var` has run.
class A { a = 1; }
class B { b = 2; }
(function () {
  const first: A = f(); console.log(first);
  var f = () => new B();
  const then: A = f(); console.log(then);
  function f() { return new A(); }
})();
(function () {
  function g() { }
  const ask = () => { if (typeof g !== "function") { const x: A = g; console.log(x); } };
  ask(); for (var g of [new B()]) ask();
  function h() { return new A(); }
  var h; const same: A = h(); console.log(same);
  function k() { }
  var [k] = [new B()]; if (typeof k !== "function") { const y: A = k; console.log(y); }
  function m() { }
  var m: A = new B();
})();
(function () {
  function n() { }
  n = new A(); if (n instanceof A) { var n = new B(); const x: A = n; console.log(x); }
  function isA(v) { return v instanceof A; }
  var isA = () => true;
  const ask = (v) => { if (isA(v)) { const y: A = v; console.log(y); } }; ask(new B());
})();
