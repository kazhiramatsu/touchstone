// open: 5:7, 5:34, 6:7, 7:7, 8:7, 10:7, 11:7, 14:7, 16:7, 17:7, 21:7, 22:7, 23:7, 24:7
// A number alone is a length. The same number with a neighbour, or given to of, is an element.
class A { a = 0; }
class B { b = 1; }
const hole: A = new Array(2)[0], kept: A = Array.of<any>(new A(), new B())[0] as any;
const one: A = new Array(new B() as any)[0];
const two: A = Array(2, new B() as any)[0];
const number: A = Array.of(2 as any)[0];
const many: any[] = [1, 2, 3, 4, new B()];
const last: A = new Array(...many)[4];
const more: A = Array.of(...many)[4];
const xs: any[] = [new A(), new B()];
const same = xs.copyWithin(0, 1);
const moved: A = same[0];
const ys: any[] = [new A()];
const before: A = ys[0];
const replacement: A = ys.with(0, new B())[0];
const changed = ys.toSpliced(0, 0, ...many);
const mapped = ys.flatMap(function (this: any, x, i, all): any { return [this, x, i, all]; }, new B());
const cycle: any[] = [[[new B()]]]; cycle.push(cycle);
const inserted: A = changed[4];
const self: A = mapped[0];
const inner: A = cycle.flat(3)[0];
const direct: A = [new B() as any].flatMap(x => x)[0];
console.log(hole, kept, one, two, number, last, more, moved, before, replacement, inserted, self, inner, direct);
console.log(xs === same, xs.valueOf() === xs, xs.isPrototypeOf(new B()), [[new B()]].flat()[0]);
