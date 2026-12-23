// open: 5:65
// What a function of the library's without a rule gives may have methods that go by the names of an array's and do something else.
import { Readable } from "node:stream";
class A { a = 1; }
const stream: any = Readable.from([1]).map((x: any): any => x), x: A = stream;
console.log(x instanceof Readable);
