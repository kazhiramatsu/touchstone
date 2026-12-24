// open: 9:58, 12:47, 17:43, 18:7, 23:38, 24:12, 24:30, 31:1, 31:2, 31:11, 39:6, 39:15, 39:15, 44:47, 54:6, 59:47, 66:3, 69:17, 78:47
// What the types of an iterator ask of it: of `for await` the async iterator and what its results are waited for as,
// of a pattern and of `.value`; and a generator's yield and return of a promise, which nothing waits for.
{
class R1 { value = 1; done = false; }
class B1 { value = 2; done = false; }
class It1 extends R1 {
  n = 0;
  next(): Promise<R1> { this.n++; return Promise.resolve((this.n > 1 ? { value: 0, done: true } : new B1()) as unknown as R1); }
  [Symbol.asyncIterator]() { return this; }
}
async function main() { for await (const v of new It1()) console.log(v); }
main();
}
{
class T2 { t = 1; }
function* g(): Generator<T2, T2> { return Promise.resolve(new T2()) as unknown as T2; }
const x: T2 = g().next().value;
console.log(x instanceof T2);
}
{
class T3 { t = 1; }
function* g(): Generator<T3> { yield Promise.resolve(new T3()) as unknown as T3; }
for (const t of g()) { const x: T3 = t; console.log(x instanceof T3); }
}
{
class U4 { k = 1; }
class T4 { k = 2; then(f: (u: U4) => void) { f(new U4()); } }
const us: any = [new U4()];
let k = 0;
[{ k }] = us as T4[];
console.log(k);
}
{
class U5 { k = 1; }
class T5 { k = 2; then(f: (u: U5) => void) { f(new U5()); } }
const us: any = [new U5()];
let k = 0;
for ({ k } of us as T5[]) console.log(k);
}
{
class R6 { k = 1; } class B6 { k = 2; }
const b: any = new B6();
async function main() { let k = 0; for await ({ k } of [Promise.resolve(b)] as Promise<R6>[]) console.log(k); }
main();
}
{
class R7 { k = 1; } class X7 { k = 2; }
class Both7 {
  *[Symbol.iterator](): Generator<R7> { const x: any = new X7(); yield x; }
  async *[Symbol.asyncIterator](): AsyncGenerator<X7> { yield new X7(); }
}
let k = 0;
for ({ k } of new Both7()) console.log(k);
}
{
class R8 { k = 1; } class B8 { k = 2; }
async function* g(): AsyncGenerator<R8> { const b: any = new B8(); yield b; }
async function main() { let k = 0; for await ({ k } of g()) console.log(k); }
main();
}
{
class U9 { value = 1; done = true; }
class T9 { value = 2; done = true; then(f: (u: U9) => void) { f(new U9()); } }
class It9 {
  next(): T9 { const u: any = new U9(); return u; }
  [Symbol.iterator]() { return this; }
}
for (const v of new It9()) console.log(v);
}
{
class R10 { value = 1; done = true; }
class B10 { value = 2; done = true; }
class It10 {
  next(): Promise<R10> { const b: any = new B10(); return Promise.resolve(b); }
  [Symbol.asyncIterator]() { return this; }
}
async function main() { for await (const v of new It10()) console.log(v); }
main();
}
// in part: 18:15, 24:17, 54:15, 59:56
