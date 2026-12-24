// open: 3:7, 3:19, 4:50, 4:99
function id<T>(x: T): T { return 5 as any; }
const s: string = id("a"); console.log(typeof s);
class B<T> { constructor(public v: T) {} } const b: B<string> = new B<any>(5); console.log(typeof b.v);
