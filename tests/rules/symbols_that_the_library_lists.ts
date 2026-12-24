// open: 9:12, 9:45, 13:14, 13:48, 18:57, 18:97
// The symbols that the library lists are an object's own, and one of them may be the key of an iterator's method: what is
// stored under it is that method, read, written or defined.
class A { a = 1; }
class B { b = 2; }
const src = { *[Symbol.iterator]() { yield new B(); } };
const dst: any = {};
for (const s of Object.getOwnPropertySymbols(src)) dst[s] = (src as any)[s];
for (const x of dst as Iterable<A>) { const y: A = x; console.log(y); }
for (const s of Object.getOwnPropertySymbols(src)) {
  const { [s]: f } = src as any;
  const copy = { [s]: f };
  for (const x of copy as Iterable<A>) { const z: A = x; console.log(z); }
}
const later = { async *[Symbol.asyncIterator]() { yield new B(); } };
const there: any = {};
for (const s of Object.getOwnPropertySymbols(later)) Object.defineProperty(there, s, { value: (later as any)[s] });
async function main(): Promise<void> { for await (const x of there as AsyncIterable<A>) { const w: A = x; console.log(w); } }
void main();
// in part: 9:17, 13:19, 18:62
