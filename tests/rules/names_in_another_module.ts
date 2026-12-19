// open: 
// The same of a module that says only at its end that it is one.
enum Kind { a }
const item: any = Kind.a, made: any = item;
class A { a: string = "a"; }
for (const one of [new A()]) { console.log(made()?.a); function made(): A { return one; } }
export { Kind };
