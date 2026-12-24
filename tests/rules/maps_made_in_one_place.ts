// open: 8:7, 8:26, 8:47, 8:66, 9:13, 9:18, 9:23, 9:28
// Each `new Map` makes a map of its own, also where one expression makes them all.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), made = (): Map<any, any> => new Map();
const one = made(), two = made(), three = made(), four = made();
one.set(1, a); two.set(1, b); three.set(1, a); four.set(1, b);
const x: A = one.get(1), y: A = three.get(1), z: A = two.get(1), w: A = four.get(1);
console.log(x.a, y.a, z.a, w.a);
