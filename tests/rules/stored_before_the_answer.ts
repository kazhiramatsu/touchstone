// open: 7:72, 7:96, 8:80, 8:104, 9:78, 9:105, 10:83, 10:110, 11:126, 11:153
// What stands under `s.e` when `s.e.kind` is read is another thing than what stands there when the answer is known: what it is
// compared with has stored something there. The test says of the `s` that it had an A there, and nothing of what it has now.
class A { t = "a"; kind = 1; }
class B { t = "b"; kind = 2; }
const s: any = { e: new A() }, p: any = { e: new A() }, q: any = { of: { e: new A() } }, r: any = { of: { e: new A() } }, u: any = { of: { e: new A(), more: {} } };
const f = (): void => { if (s.e.kind === ((s.e = new B()), 1)) { const a: A = s.e; console.log(a.t); } };
const g = (): void => { switch (p.e.kind) { case ((p.e = new B()), 1): { const a: A = p.e; console.log(a.t); } } };
const h = (): void => { if (q.of.e.kind === ((q.of.e = new B()), 1)) { const a: A = q.of.e; console.log(a.t); } };
const i = (): void => { if (r.of.e.kind === ((r.of = { e: new B() }), 1)) { const a: A = r.of.e; console.log(a.t); } };
const j = (): void => { if ("a" === u.of.e.t) { switch (u.of.e.kind) { case ((u.of.more = {}, u.of.e = new B()), 1): { const a: A = u.of.e; console.log(a.t); } } } };
f(); g(); h(); i(); j();
export {};
