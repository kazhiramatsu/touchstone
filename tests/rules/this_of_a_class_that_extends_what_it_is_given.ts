// proved
// (a class without a name that extends a parameter: its `this` is of it, whatever is made below it)
class Ground { n: number; constructor(n: number) { this.n = n; } }
function mixed<T extends new (...a: any[]) => Ground>(B: T) {
  return class extends B { put(n: number): void { this.n = n; } };
}
const Mixed = mixed(Ground);
class Over extends Mixed { constructor(q: number) { super(q); } }
const over = new Over(1.5);
over.put(2);
console.log(over.n);
// in part: 4:55
