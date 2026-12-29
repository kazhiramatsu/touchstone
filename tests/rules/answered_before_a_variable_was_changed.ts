// open: 8:130, 8:137, 8:155, 9:137, 9:144, 9:162, 10:120, 10:132, 10:132, 11:118, 11:127, 11:127, 12:141, 12:148, 12:166
// What a constant says of a variable, or a constant that has been taken out of it, says nothing of what the variable gets after that: not in a function either that is made behind the last assignment.
class A { a = 1; }
class B { b = "x"; }
type S = { k: "a"; v: number } | { k: "b"; v: string };
const a: A | B = new A(), b: A | B = new B(), seen: unknown[] = [];
const one = (p: A | B, q: A | B): void => { let y = q; const no = !(y instanceof A); if (!(p instanceof A)) return; y = p; const f = (): void => { if (no) { const x: A = y as A; seen.push(x.a); } }; f(); }; one(a, b);
const two = (p: A | B, q: A | B): void => { let y = q; const is = y instanceof B; y = p; const f = (): void => { if (is) { const x: B = y as B; seen.push(x.b); } }; f(); }; two(a, b);
const three = (p: A | B, q: A | B): void => { let y = q; const is = y instanceof B && y; y = p; const f = (): void => { if (is) { const x: B = y as B; seen.push(x.b); } }; f(); }; three(a, b);
const four = (p: S, q: S): void => { let o = p; const { k } = o; o = q; const f = (): void => { if (k === "a") { const x: number = o.v as number; seen.push(x); } }; f(); }; four({ k: "a", v: 1 }, { k: "b", v: "s" });
const five = (p: S, q: S): void => { let o = p; const k = o.k; o = q; const f = (): void => { if (k === "a") { const x: "a" = o.k as "a"; seen.push(x); } }; f(); }; five({ k: "a", v: 1 }, { k: "b", v: "s" });
const six = (p: A | B, q: A | B): void => { let y = q; const f = (): void => { const is = y instanceof B, g = (): void => { if (is) { const x: B = y as B; seen.push(x.b); } }; y = p; g(); }; f(); }; six(a, b);
// Where it has got it before, it does.
const last = (p: A | B, q: A | B): void => { let y = q; if (q instanceof A) y = p; const is = y instanceof A, f = (): number => (is ? y.a : y.b.length); seen.push(f()); }; last(b, a);
const tag = (p: S, q: S): void => { let o = p; o = q; const { k } = o, f = (): number => (k === "a" ? o.v as number : (o.v as string).length); seen.push(f()); }; tag({ k: "a", v: 1 }, { k: "b", v: "s" });
console.log(seen);
