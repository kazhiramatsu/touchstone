// open: 6:16, 7:17
// Each of the two parameters is wrong because of a value that has passed the other, where it was right. Neither is open
// because the other is, and both have to be told.
class A { a: string = "a"; }
class B { b: string = "b"; }
function first(x: A, n: number): void { if (n > 0) second(x as any, n - 1); }
function second(y: B, n: number): void { if (n > 0) first(y as any, n - 1); }
first(new A(), 1);
second(new B(), 1);
