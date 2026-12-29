// as a library
// Code that nobody knows (`Intl` is) may ask what it is handed for anything. What a caller hands over does nothing when `instanceof` looks at it,
// and a class or a function that the module keeps to itself has not got out: what is under a name of one is what has been put there.
void new Intl.NumberFormat("en");
export class N { name = "n"; } export class Num extends N { value = 1; }
class Kept { static last: N | undefined = undefined; static at(n: N): void { Kept.last = n; } }
export function within(o: { s: N; t?: { s: N } }): number { if (o.s instanceof Num) return o.s.value; if (o.t?.s instanceof Num) return o.t.s.value; return 0; }
export class Held { constructor(private s: N) { } get(): number { if (this.s instanceof Num) return this.s.value; return 0; } }
export function keep(n: N): void { Kept.at(n); }
export function last(): string { return Kept.last !== undefined ? Kept.last.name : ""; }
