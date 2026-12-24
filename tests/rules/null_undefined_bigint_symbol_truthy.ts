// open: 10:7, 10:15, 15:42, 15:50, 17:45, 17:53, 24:35, 24:43
// Null and undefined are distinct; bigint and symbol are distinct; truthy narrowing drops null, undefined, false, 0, "", 0n.
class A { a = 1; }
class B { b = 2; }
function useA(x: A) { return x.a; }

// truthy narrowing on booleans, numbers, strings, bigints, null, undefined
function pick(flag: unknown): unknown { return flag ? new A() : new B(); }
const a1: A = pick(true) as A, a2: A = pick(1) as A, a3: A = pick("x") as A, a4: A = pick(1n) as A, a5: A = pick(Symbol("s")) as A, a6: A = pick({}) as A;
const b1: A = pick(false) as A;
console.log(useA(a1), useA(a2), useA(a3), useA(a4), useA(a5), useA(a6), b1 instanceof B);

// strict null vs undefined narrowing
function checkNull(x: unknown): unknown { if (x === null) return new B(); if (x === undefined) return new A(); return new A(); }
const n1: A = checkNull(undefined) as A, n2: A = checkNull(null) as A;
function checkNotNull(x: unknown): unknown { if (x !== null) return new A(); return new B(); }
const n3: A = checkNotNull(undefined) as A, n4: A = checkNotNull(null) as A;
function checkLooseNull(x: unknown): unknown { if (x != null) return new A(); return new B(); }
const n5: A = checkLooseNull(new A()) as A, n6: A = checkLooseNull(0) as A;
console.log(useA(n1), n2 instanceof B, useA(n3), n4 instanceof B, useA(n5), useA(n6));

// bigint vs symbol narrowing
function checkPrim(x: unknown): unknown { if (typeof x === "bigint") return new A(); if (typeof x === "symbol") return new B(); return new A(); }
const p1: A = checkPrim(1n) as A, p2: A = checkPrim(Symbol("s")) as A;
console.log(useA(p1), p2 instanceof B);
