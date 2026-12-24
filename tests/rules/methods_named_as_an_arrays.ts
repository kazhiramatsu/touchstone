// open: 5:50, 5:51, 11:38, 11:107
// A method that has the name of an array's: where no array can come, nothing of the array's own happens, be it what it
// gives, the callback that it calls or the text that it asks for. (A string has some of the names too.)
class A { a: number = 1; slice(): A { return new A(); } push(_x?: any): A { return this; } map(_f: any): A { return this; } find(_f: any): A { return this; } join(_x: any): A { return this; } }
class Quiet { toString(): string { return String((this as unknown as A).a); } }
const one: A = new A().slice(), two: A = new A().push(new Quiet()), three: A = new A().map((x: any): any => (x as A).a), four: A = new A().find((x: any) => (x as A).a);
const five: A = new A().join(new Quiet());
console.log(JSON.stringify("hello".slice(1, 3)), JSON.stringify("ab".concat("c")), one.a, two.a, three.a, four.a, five.a);
// where one may come, both happen
const some = (x: any): any => x.slice(), list: any = some([new A()]), other: any = some(new A());
for (const x of [list, other]) void (x as A); console.log(list.length, typeof other.a, [new Quiet()].join(new Quiet() as any));
