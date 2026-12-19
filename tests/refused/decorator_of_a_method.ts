// no rule: 5:11
// A decorator runs with the class, not with the method that it stands on.
class A { a = "a"; }
function dec(x: unknown, ..._rest: unknown[]): void { console.log(String((x as A).a)); }
class B { @dec m(): void { } }
void B;
