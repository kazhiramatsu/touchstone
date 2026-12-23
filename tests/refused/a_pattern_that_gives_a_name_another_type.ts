// no rule: 5:15
// The name has the type of its first declaration, and nobody asks for what the pattern says of it.
class A { a = 1; }
class B { b = 2; }
var x: any, { x }: { x: A } = { x: new B() } as any; console.log(x);
