// open: 4:74, 4:75
// A decorator runs with the class, not with the method that it stands on.
class A { a = "a"; }
function dec(x: unknown, ..._rest: unknown[]): void { console.log(String((x as A).a)); }
class B { @dec m(): void { } }
void B;
// Node's own translation does otherwise: it does not know decorators.
