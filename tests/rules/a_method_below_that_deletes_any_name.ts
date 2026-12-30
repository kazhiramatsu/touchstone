// open: 8:108
// The method of a class below deletes something by a name that nobody knows: where the call may run that one, nothing is known any more of what was there.
class Box { item: string | undefined = "a"; }
const box = new Box();
class A { m(): void { } }
class B extends A { override m(): void { delete (box as any)[JSON.parse('"item"')]; } }
const pick = (n: number): A => (n ? new A() : new B());
function either(a: A): void { if (box.item !== undefined) { a.m(); const c: string | undefined = box.item, z: string = c; console.log(z); } }
either(pick(1)); either(pick(0));
export {};
