// open: 4:12, 5:107
// The same as `names_a_handler_answers`, where a proxy goes further than anybody follows it.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), p: any = new Proxy({ } as any, { get(_: any, k: any): any { return of[k]; } }), x: A = p.constructor;
console.log((x as any) === Of);
Object.keys(p);
