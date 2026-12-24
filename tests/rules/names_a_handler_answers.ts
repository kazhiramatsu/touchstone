// open: 5:12, 6:107
// What a trap gives for a name that no text spells which is made as the program runs comes out of the proxy too, where the program
// writes that name.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), p: any = new Proxy({ } as any, { get(_: any, k: any): any { return of[k]; } }), x: A = p.constructor;
console.log((x as any) === Of);
