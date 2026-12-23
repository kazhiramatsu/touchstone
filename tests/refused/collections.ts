// no rule: 5:1, 6:1, 7:14
// Ways around what the library's collections do.
class A { a: string = "a"; }
class Own extends Set<A> { also(x: any): any { return x; } }
(Set as any).prototype.add = null;
delete (Map as any).prototype.get;
(Own as any)[Symbol.species];
