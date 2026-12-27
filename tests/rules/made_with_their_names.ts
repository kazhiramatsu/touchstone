// open: 5:11, 12:140, 15:82, 15:101, 21:9, 21:101, 21:120
// in part: 17:9
// What the library makes has its names from its beginning on: what `Promise.withResolvers`, `Promise.allSettled` and `encodeInto` give.
class A { a = 1; }
class B { b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
async function main(): Promise<void> {
  const first: PromiseWithResolvers<A> = Promise.withResolvers<A>(), second = Promise.withResolvers<A>();
  first.resolve(new A()); second.reject(new B());
  Promise.race([first.promise, second.promise]).then((x) => { const y: A = x; see(y); });
  const { promise, resolve }: { promise: Promise<any>; resolve: (x: any) => void } = Promise.withResolvers<any>(); resolve(new B()); const w: A = await promise; see(w);
  for (const s of await Promise.allSettled([first.promise, second.promise])) {
    const how: string = s.status; see(how);
    if (s.status === "fulfilled") { const v: A = s.value; see(v); } else { const why: B = s.reason, not: A = s.reason; see(why); see(not); }
  }
  const room = new Uint8Array(4), done: { read: number; written: number } = new TextEncoder().encodeInto("ab", room), n: number = done.read + done.written; see(n);
  const settle: (x: A) => void = first.resolve, refuse: (x: any) => void = first.reject; see(settle); see(refuse);
  const wrong = new Error("a"), text: string = wrong.message, kind: string = wrong.name; see(text); see(kind);
  // one of them is taken away again
  const less = Promise.withResolvers<A>(); delete (less as { promise?: Promise<A> }).promise; const gone: Promise<A> = less.promise; see(gone);
  console.log(seen.join());
}
main();
