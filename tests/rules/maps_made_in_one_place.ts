// open: 8:71, 8:102, 9:25, 9:31
// Each `new Map` makes a map of its own, also where one expression makes them all.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), made = (): Map<any, any> => new Map();
const one = made(), two = made(), three = made(), four = made();
one.set(1, a); two.set(1, b); three.set(1, a); four.set(1, b);
const x: A | undefined = one.get(1), y: A | undefined = three.get(1), z: A | undefined = two.get(1), w: A | undefined = four.get(1);
console.log(x?.a, y?.a, z?.a, w?.a);
