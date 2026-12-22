// open: 4:14, 12:43
// What an iterator has for its `constructor` is the library's `Iterator`, a generator's too. An async generator's is no function.
class A { a = 1; }
function use(x: A): void { console.log(x instanceof A, typeof x); }
function* gives(): Generator<number> { yield 1; }
async function* waits(): AsyncGenerator<number> { yield 1; }
const each: any = (new Map([[1, 1]]).values() as any).constructor, helped: any = ([1].values() as any).map((x: number) => x).constructor;
const given: any = (gives() as any).constructor, waited: any = (waits() as any).constructor;
if (typeof each === "function") use(each);
if (typeof helped === "function") use(helped);
if (typeof given === "function") use(given);
if (typeof waited !== "function") { const x: A = waited; use(x); }
console.log(each === helped, each === given, each === waited, waited === undefined);
