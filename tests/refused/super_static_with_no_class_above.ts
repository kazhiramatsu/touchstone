// no rule: 3:46
// What stands above a class that extends nothing is what all functions inherit from. Under a name that nobody knows that has no rule.
class A { static m(k: string): any { return (super[("to" + k) as never] as any); } }
console.log(typeof A.m("String"));
