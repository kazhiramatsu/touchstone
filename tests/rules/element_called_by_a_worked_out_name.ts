// open: 4:11, 5:11, 6:42, 9:7, 10:7
// By a name that nobody knows an array may give one of its methods as well, which are as good as something from outside: that is
// called for the array then, and may put there what it is given.
class A { a = 1; }
class B { b = 2; }
const calls: any = [function (this: any, x: number): any { return this; }], zero: string = ["0"].join(""), push: string = ["pu", "sh"].join("");
console.log(calls[zero](1) === calls);
const xs: any = [new A()]; xs[push](new B());
const x: A = xs[1]; console.log(x);
const y: A = xs[["po", "p"].join("")](); console.log(y);
