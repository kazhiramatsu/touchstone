// open: 8:7, 12:55, 14:25, 15:39, 15:55, 20:30, 21:7, 23:23, 23:40, 24:43, 29:7, 32:30, 33:56, 37:57
// A class has a name and a length from the beginning, as a function has, and its prototype a `constructor`: they are not
// counted. A descriptor that says so makes them counted, and says nothing of what they are; whoever copies them gets them then.
class A { a = 1; }
class B { b = 2; }
class Named { static held: any = new B(); }
Object.defineProperty(Named, "name", { enumerable: true });
const name: A = ({ ...Named } as any).name;
console.log(name);
class Long { constructor(..._given: number[]) { } }
Object.defineProperty(Long, "length", { enumerable: true });
for (const v of Object.values(Long) as any[]) { const length: A = v; console.log(length); }
class Up { static held: any = new B(); }
Object.defineProperties(Up.prototype, { constructor: { enumerable: true } });
const { constructor: up }: any = { ...Up.prototype }, above: A = up.held;
console.log(above);
// (and by a name that is worked out)
class Other { static held: any = new B(); }
const names = ["name", "length", "constructor"];
Object.defineProperty(Other, names[0]!, { enumerable: true });
const texts: A = (Object.assign({}, Other) as any).name;
console.log(texts);
Object.defineProperty(Other.prototype, names[2]!, { enumerable: true });
const { ...rest }: any = Other.prototype, other: A = rest.constructor.held;
console.log(other);
// a function has a name and a length as well
function called(_one: number): void { }
Object.defineProperty(called, "name", { enumerable: true });
const word: A = ({ ...called } as any).name;
console.log(word);
const arrow = (_one: number, _two: number): void => { };
Object.defineProperty(arrow, names[1]!, { enumerable: true });
for (const v of Object.values(arrow) as any[]) { const count: A = v; console.log(count); }
// what is not counted is not copied
class Plain { static held = new A(); }
Object.defineProperty(Plain, "name", { enumerable: false });
const none: A | undefined = ({ ...Plain } as any).name, held: A = ({ ...Plain } as any).held;
console.log(none, held);
