// open: 3:78, 3:85
class A { x = 1 } class B { y = 2 }
const m: any = new Map([["k", new B()]]); const n: Map<string, A> = m; const a: A = n.get("k")!; console.log(a instanceof A);
