// no rule: 7:1, 8:43, 9:1
// What the library deletes from a class's prototype has no rule, as what `delete` takes from one has none: by Reflect, by a name
// for its function, by a borrowed method of the arrays.
class A { m(): number { return 1; } }
class R extends A { override m(): number { return 3; } 0(): number { return 4; } }
(R.prototype as any).length = 1;
Reflect.deleteProperty(R.prototype, "m");
{ const deletes = Reflect.deleteProperty; deletes(R.prototype, "m"); }
Array.prototype.pop.call(R.prototype);
