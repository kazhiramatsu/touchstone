// open: 15:57, 16:65, 19:38, 19:74, 20:41, 20:89, 20:105, 21:9, 21:55, 21:79, 21:112, 22:9, 22:39, 22:84, 22:95, 23:9, 23:36, 23:119, 23:130, 24:9, 24:33, 24:58, 25:36, 25:123, 26:9, 26:36, 26:57, 26:64, 26:75, 26:88, 27:52, 27:88
// What `Promise.all` and `Promise.allSettled` give of a list stands where its promise stood.
class A { a = 1; }
class B { b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
const late = async <T>(x: T): Promise<T> => x;
type Two = [Promise<any>, Promise<any>];
async function main(): Promise<void> {
  const [a, b] = await Promise.all([late(new A()), late(new B())]), x: A = a, y: B = b; see(x); see(y);
  const three: [A, B, number] = await Promise.all([late(new A()), new B(), 3]); see(three[1]); see(three[2]);
  const pair: [Promise<A>, Promise<B>] = [late(new A()), late(new B())], [p, q] = await Promise.all(pair), p1: A = p, q1: B = q; see(p1); see(q1);
  const [s, t] = await Promise.allSettled([late(new A()), late(new B())]);
  if (s.status === "fulfilled") { const v: A = s.value; see(v); }
  if (t.status === "fulfilled") { const v: B = t.value, w: A = t.value as any; see(v); see(w); }
  const many = await Promise.all([new A(), new A()].map(late)), first: A = many[0]!; see(first);
  const exact: [PromiseSettledResult<A>, PromiseSettledResult<B>] = await Promise.allSettled([late(new A()), late(new B())]); see(exact.length);
  // a list that has less than its type tells of, more, one that changes, and no list at all
  const [, less] = await Promise.all([late(new A())] as unknown as Two), l: A = less; see(l);
  const more: any[] = await Promise.all([new A(), new A(), new B()] as unknown as Two), m: A = more[2], m0: A = more[0]; see(m); see(m0);
  const turned: Two = [late(new A()), late(new B())]; turned.reverse(); const [u] = await Promise.all(turned), u0: A = u; see(u0);
  const [k, none] = await Promise.all(new Set([late(new A())]) as unknown as Two), k0: A = k, k1: A = none; see(k0); see(k1);
  const [c, d] = await Promise.all((function* () { yield late(new A()); yield late(new B()); })() as unknown as Two), c0: A = c, d0: A = d; see(c0); see(d0);
  const [e] = await Promise.all("xy" as unknown as Two), e0: A = e; see(e0);
  const [g, h] = await Promise.all([{ then: (f: any): void => { f(new B()); } }, late(late(new A()))] as unknown as Two), g0: A = g, h0: A = h; see(g0); see(h0);
  const spread = await Promise.all([...pair, late(1)]), z: A = spread[0], z1: number = spread[2] as any; see(z); see(z1);
  const [n0, n1]: any[] = await Promise.allSettled([late(new A())] as unknown as Two), n2: string = n1?.status, n3: string = n0.status; see(n2); see(n3);
  console.log(seen.join());
}
main();
