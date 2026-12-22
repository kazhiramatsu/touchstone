// no rule: 7:1, 8:1, 9:1, 11:1, 12:43, 12:66, 13:1
// What a class's prototype loses of what all objects have (or loses by a name that nobody knows, which may be one of those) is
// found again with all objects, where there is no class above: that has no rule, whoever deletes it.
class A { m(): number { return 1; } toString(): string { return "a"; } }
class B extends A { override toString(): string { return "b"; } }
const some = "m" + String(Math.random()), p: any = A.prototype;
delete p.toString;
delete p.constructor;
delete p[some];
delete (B.prototype as any)[some];
Reflect.deleteProperty(p, some);
{ const deletes = Reflect.deleteProperty; deletes(p, "valueOf"); deletes(p, "toString"); }
Array.prototype.pop.call(p);
