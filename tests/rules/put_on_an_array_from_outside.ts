// open: 3:11, 4:11, 7:7, 9:7, 11:7, 12:7
// Code from outside that is called for an array may put there what it has, under a name or a number.
class A { a = 1; }
class B { b = 2; }
const put: any = new Function("k", "v", "this[k] = v; return this;"), xs: any = [new A()], ys: any[] = [new A()], other: any[] = [new A()];
put.call(xs, "extra", new B());
const named: A = xs.extra; console.log(named);
put.call(xs, 0, new B());
const first: A = xs[0]; console.log(first);
Reflect.set({}, "z", new B(), other);
const there: A = (other as any).z; console.log(there);
const safe: A = ys[0]; console.log(safe);
