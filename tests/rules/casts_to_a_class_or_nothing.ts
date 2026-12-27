// open: 6:7, 6:11, 6:36, 6:40, 7:33, 7:52, 8:7, 8:19, 9:7, 9:26, 9:70, 10:57, 10:88, 10:131
// tested: 6:11, 6:40, 9:26, 10:57, 10:88, 10:131; open: 8:7, 8:19, 9:70
// A cast that is a test lets null through where its type has null, and undefined where it has undefined, and neither of them where it has not.
class A { n = 1; }
const out = (s: string): any => JSON.parse(s), some: any = new A(), tries = (f: () => unknown): unknown => { try { return f(); } catch (e) { return e instanceof TypeError ? "no" : "?"; } };
const a = out("null") as A | null, b = out("[]")[0] as A | undefined, c = some as A | null, d = some as A;
const a1: any = a, b1: any = b, c1: A | null = a1, d1: A | undefined = b1;
const a2: A = a1, b2: A = b1;
const e: A | undefined = out("[]")[0] as A | undefined, e1: any = e, e2: A | null = e1;
console.log(a, b, c, d, c1, d1, a2, b2, e2, tries(() => out("null") as A), tries(() => out("null") as A | undefined), tries(() => out("[]")[0] as A | null));
