// no rule: 6:1, 7:34, 8:28, 9:1, 10:18, 11:1, 12:6, 13:1, 13:3
// What the library's collections can do and has no translation, where the program asks for it; and ways around what has one.
class A { a: string = "a"; }
class Own extends Set<A> { also(x: any): any { return x; } }
const s: any = new Set([new A()]), t: any = new Own([new A()]);
s.union(t);
const through = (x: any): any => x.difference(t); through(s);
void t.also(1); try { void t.isSubsetOf(s); } catch { }
s.add.call(t, 1);
const add: any = s.add.bind(t); void add;
(Set as any).prototype.add = null;
void (Map as any).prototype;
t[Symbol.toStringTag];
