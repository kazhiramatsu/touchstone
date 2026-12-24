// open: 4:11, 4:18, 6:14, 8:53, 8:63, 8:82, 10:20, 12:18, 12:90, 12:108, 12:130, 13:7
// The same where nothing but what fits has gone out: what comes back is that, or something of nobody's, which a test tells
// apart; and what has not been given to anybody nobody has.
class A { a = 1; next: A | undefined; }
class B { b = 2; }
class Kept { k: Kept = this; }
const s: any = Array.from.call(null as any, [new A()] as any), kept = new Kept(), b = new B();
s.forEach((x: any) => { if (x instanceof A) { const a: A = x, n: A | undefined = x.next; console.log(a, n); } });
if (s instanceof Kept) { const k: Kept = s; console.log(k); }
const found: any = Object.groupBy([new A()], () => "k").k;
if (found instanceof Kept || found instanceof B) { const k: Kept = found as any; console.log(k); }
for (const x of [new WeakRef(new A()).deref(), found[0]] as any[]) if (x instanceof A) { x.next = x; const a: A = x; console.log(a.next === a); }
const k: Kept = kept.k, l: B = b;
console.log(k, l);
// tested: ; open: 4:11, 4:18, 6:14, 8:53, 8:63, 8:82, 10:20, 12:18, 12:90, 12:108, 12:130, 13:7
// in part: 12:18
