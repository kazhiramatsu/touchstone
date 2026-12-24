// open: 35:20, 35:29, 38:7, 40:6, 40:20, 40:29, 40:29, 49:23, 49:30
// Object literals carry born shapes; property tests narrow parent objects; delete, setter, and escape invalidate born.
class A { a = 1; }
class B { b = 2; }
function useA(x: A) { return x.a; }
function useB(x: B) { return x.b; }

// 1. Discriminated union via boolean property (truthy) in both branches
type Res = { ok: true; val: A } | { ok: false; val: B };
function handleRes(r: Res) {
  if (r.ok) return useA(r.val as A);
  return useB(r.val as B);
}
console.log(handleRes({ ok: true, val: new A() }), handleRes({ ok: false, val: new B() }));

// 2. Discriminated union via typeof, Array.isArray, instanceof, and != null on a property
type Box = { tag: string; payload: A } | { tag: number[]; payload: B } | { tag: A; payload: A } | { tag: null; payload: B };
function handleBox(x: Box) {
  if (typeof x.tag === "string") return useA(x.payload as A);
  if (Array.isArray(x.tag)) return useB(x.payload as B);
  if (x.tag instanceof A) return useA(x.payload as A);
  if (x.tag != null) return useA(x.payload as A);
  return useB(x.payload as B);
}
console.log(
  handleBox({ tag: "s", payload: new A() }),
  handleBox({ tag: [1], payload: new B() }),
  handleBox({ tag: new A(), payload: new A() }),
  handleBox({ tag: null, payload: new B() }),
);

// 3. delete invalidates born on that object
const d: { ok?: boolean; val: A | B } = { ok: true, val: new B() };
delete d.ok;
if (!d.ok) { const bad: A = d.val as A; console.log(bad instanceof B); }

// 4. setter replacement invalidates born on that object
const s: { ok: boolean; val: A | B } = { ok: true, val: new B() };
Object.defineProperty(s, "ok", { set(_v: unknown) {} });
if (!s.ok) { const bad: A = s.val as A; console.log(bad instanceof B); }

// 5. Optional chaining with falsy branch keeps undefined
function optCheck(o: { ok: true; val: A } | undefined) {
  if (o?.ok) return useA(o.val as A);
  // o may still be undefined here, and if o is { ok: false, val: B } it enters too
  return 0;
}
function optBad(o: { ok: boolean; val: A | B } | undefined) {
  if (!o?.ok) { const x: A = (o?.val ?? new B()) as A; return x instanceof B; }
  return false;
}
console.log(optCheck({ ok: true, val: new A() }), optCheck(undefined), optBad({ ok: false, val: new A() }), optBad(undefined));
