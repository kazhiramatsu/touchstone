// open: 5:15, 7:6
// A parameter that lets several types in asks for them, but one that says it takes anything.
class A { a = 1; }
function give<T>(x: any): T { return x; }
function some(x: A | undefined | null): void { console.log(typeof x); }
function all<T>(x: T | {} | undefined | null): T | undefined { return x instanceof A ? x as any : undefined; }
some(give<A>({ a: 1 })); all(give<A>({ a: 1 }));
console.log(all(give<A>(new A()))?.a);
