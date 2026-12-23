// no rule: 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1, 15:1, 18:1, 19:1, 20:1, 21:1, 23:54, 24:1
// More is known of these than of code from outside: what one of them makes, what stands under a name of theirs, or what inherits from
// what they have for a prototype. What a program puts there through a value would be missed where the library's is asked for.
import { Worker } from "node:worker_threads";
class A { a = 1; }
const numbers: any = Uint8Array, functions: any = Function, iterators: any = Iterator, bytes: any = Buffer, address: any = URL, list: any = Array;
numbers.prototype.other = new A();
functions.prototype.other = new A();
iterators.prototype.other = new A();
bytes.from = (): any => new A();
address.canParse = (): any => new A();
list.prototype.at = (): any => new A();
Object.assign(numbers.prototype, { at: (): any => new A() });
Object.defineProperty(numbers.prototype, "at", { value: (): any => new A() });
Reflect.set(numbers, "of", (): any => new A());
delete numbers.prototype.other;
const heads: any = Headers, large: any = BigInt, clock: any = process.hrtime, thread: any = Worker;
heads.prototype.get = (): any => new A();
large.asIntN = (): any => new A();
clock.bigint = (): any => new A();
thread.prototype.postMessage = (): any => new A();
// (whoever has one to give)
for (const some of [Int8Array, Int16Array] as any[]) some.prototype.other = new A();
(new Uint8Array(1) as any).constructor.prototype.other = new A();
console.log((new Uint8Array(1) as any).other, (console.log as any).other, ([1].values() as any).other, Buffer.from("a"), URL.canParse("a"), [1].at(0));
