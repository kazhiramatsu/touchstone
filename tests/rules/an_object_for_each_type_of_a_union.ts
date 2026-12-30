// open:
// What stands under the name that tells the types of a union apart may be the one's or the other's: then the object is of the one or of the other.
type Token = { type: "param"; name: string } | { type: "wildcard"; name: string } | { type: "text"; value: string };
type Answer = { ok: true; n: number } | { ok: false; n: number } | { ok: undefined; n: number } | { ok: null; n: number };
type Kind = { kind: 1 | 2; s: string } | { kind: 3; s: string; f(): string };
function parse(s: string): Token[] {
  const all: Token[] = [];
  for (const c of s) {
    const type = c === "*" ? "wildcard" : "param";
    all.push({ type, name: c });
    all.push({ name: c, type: c === ":" ? "param" : "wildcard" });
  }
  return all;
}
const answer = (n: number): Answer => ({ ok: n === 0 ? undefined : n === 1 ? null : n > 2, n });
const kind = (n: 1 | 2 | 3): Kind => { const o: Kind = { kind: n, s: "a", f() { return this.s; } }; return o.kind === 3 ? { ...o, s: o.f() } : o; };
console.log(parse("a*:").map((t) => (t.type === "text" ? t.value : t.type + t.name)).join(), [0, 1, 2, 3].map((n) => answer(n).ok), ([1, 2, 3] as const).map((n) => kind(n).s).join());
export {};
