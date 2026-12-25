// Program exercising `--tested-casts --write` on non-null assertions under Node.
class A {
  v: string;
  constructor(v: string) { this.v = v; }
  show(): string { return this.v; }
  tag(s: TemplateStringsArray): string { return `${s[0]}:${this.v}`; }
}
const items: (A | undefined | null)[] = [new A("ok"), undefined, null];
let calls = 0, idx = 0;
function next(): A | undefined | null { calls++; return items[idx++]; }
// non-null passes and evaluates once
const first: A = next()!;
console.log(first.show(), calls);
// a!.m() and a!.tag`...` keep `this` as `a`
const maybeOk: A | undefined = items[0];
console.log(maybeOk!.show(), maybeOk!.tag`t`);
// undefined throws TypeError
try {
  const u: A = next()!;
  console.log("unexpected", u.v);
} catch (e) {
  console.log("undef", e instanceof TypeError, calls);
}
// null throws TypeError
try {
  const n: A = items[idx++]!;
  console.log("unexpected", n.v);
} catch (e) {
  console.log("null", e instanceof TypeError, idx);
}
// optional chain a?.b!.c does NOT throw when a is undefined
const box: { inner?: { c: string } } | undefined = Math.random() < 0 ? { inner: { c: "x" } } : undefined;
console.log("chain", box?.inner!.c);
// (a?.b)!.c DOES throw when a is undefined
try {
  console.log((box?.inner)!.c);
} catch (e) {
  console.log("paren-chain", e instanceof TypeError);
}
// ASI without semicolons
const id = (x: number) => x
maybeOk!.show()
console.log("asi", id(1))
