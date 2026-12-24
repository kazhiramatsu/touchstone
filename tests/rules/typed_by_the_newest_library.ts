// open: 6:7, 6:50, 6:54, 6:54, 6:54, 6:54, 6:101, 6:105, 6:105, 6:105, 6:120, 6:127, 7:7, 7:11, 7:11, 7:11, 7:11, 7:40, 7:45, 7:50, 7:67, 7:67, 7:67, 7:78, 7:78, 7:98, 7:104, 8:21, 8:32, 8:49, 8:69, 8:70, 8:85, 8:96, 8:97, 8:102, 8:140
// What the library's newest methods give has its type too: without their declarations it would be an `any`, and nobody would
// be asked for what comes of it.
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: { xs: A[] } = { xs: [new B() as any] }, x = o.xs.toSorted()[0]!, m = new Map<string, A>(), y = o.xs.findLast((z) => !z.a)!;
const z = o.xs.toReversed()[0]!; void [x.a, y.a, z.a]; m.set("k", o.xs[0]!); o.xs.findLastIndex((x) => x.a === "b");
m.values().forEach((x) => void x.a); for (const x of m.values().map((v) => v)) void x.a; const [v] = m.values().toArray(); console.log("", v!.a);
// in part: 8:54
