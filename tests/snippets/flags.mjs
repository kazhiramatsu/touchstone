// What becomes of numbers whose bits say what a thing is: put together by `|=`, `&=`, `^=` and `~`, asked for in every way, and
// handed to functions that choose by them what they make.
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): void => { };
const given: any = JSON.parse('{"n": 13, "half": 6.5, "text": "5", "neg": -3, "none": null, "big": 4294967301, "yes": true}');
class P { flags: number; kind: number = 0; next: any; constructor(flags: number) { this.flags = flags; } }
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  bit() { return this.r.pick(["1", "2", "4", "8", "16", "(1 << 5)"]); }
  mask() { return this.r.pick([() => this.bit(), () => this.bit(), () => `(${this.bit()} | ${this.bit()})`, () => "7", () => "0", () => "0xff", () => "-1", () => "(1 << 31)"])(); }
  /** A number, known or not. */
  num(d = 2) {
    const r = this.r, x = () => r.pick(this.xs);
    return r.pick([() => this.mask(), () => this.mask(), () => this.mask(), () => `~${this.mask()}`, () => `${x()}.flags`, () => `${x()}.flags`, () => `${x()}.kind`, () => `given.${r.pick(["n", "half", "text", "neg", "none", "big", "yes", "nothing"])}`, () => "n", () => "q",
      ...(d > 0 ? [() => `(${this.num(d - 1)} ${r.pick(["|", "&", "&", "^"])} ${this.num(d - 1)})`, () => `(${this.num(d - 1)} & ~${this.mask()})`, () => `~${this.num(d - 1)}`, () => `(${this.num(d - 1)} ${r.pick([">>", "<<", ">>>", "+", "-"])} 1)`, () => `(c${this.i}() ? ${this.num(d - 1)} : ${this.num(d - 1)})`, () => `(${x()}.flags ${r.pick(["|=", "&=", "^="])} ${this.num(d - 1)})`, () => `turn${this.i}(${x()}, ${this.num(d - 1)})`] : [])])();
  }
  test(x) {
    const r = this.r, f = r.pick([`${x}.flags`, `${x}.flags`, `${x}.flags`, `${x}.kind`, "n", "q"]), m = this.mask(), not = r.chance(0.5) ? "!==" : "===";
    return r.pick([() => `(${f} & ${m}) ${not} 0`, () => `(${f} & ${m}) ${not} 0`, () => `${f} & ${m}`, () => `!(${f} & ${m})`, () => `(${f} & ${m}) ${not} ${this.mask()}`, () => `${f} ${not} ${this.mask()}`, () => `${f} ${r.pick(["<", "<=", ">", ">="])} ${this.mask()}`, () => `${f} >= ${this.bit()} && ${f} < ${this.bit()}`,
      () => `${x} instanceof K${this.i}_${r.below(4)}`, () => `${f} ${not} undefined`, () => `(${f} & ${this.bit()}) !== 0 && (${f} & ${this.bit()}) === 0`, () => `(${f} & ${this.bit()}) !== 0 || (${f} & ${this.bit()}) === 0`, () => `has${this.i}(${x}, ${this.mask()})`, () => `${f}`])();
  }
  choose() {                 // what a function makes by its number
    const r = this.r, k = () => r.below(4), made = () => r.pick([() => `new K${this.i}_${k()}(flags)`, () => `new K${this.i}_${k()}(own)`, () => `new K${this.i}_${k()}(${this.mask()})`, () => `make${this.i}(flags & ${this.mask()})`])();
    const on = () => r.pick(["flags", "own"]), t = () => r.pick([() => `(${on()} & ${this.mask()}) !== 0`, () => `${on()} & ${this.bit()}`, () => `(${on()} & ${this.mask()}) === 0`, () => `${on()} === ${this.mask()}`, () => `${on()} >= ${this.bit()}`, () => `${on()} < ${this.bit()}`, () => `${on()} === undefined`])();
    const step = () => r.pick([() => `if (${t()}) return ${made()};`, () => `if (${t()}) { const made = ${made()}; made.kind = own; return made; }`, () => `if (${t()}) return ${made()}; else if (${t()}) return ${made()};`, () => `if (${t()}) { flags |= ${this.bit()}; }`, () => `if (${t()}) { if (${t()}) return ${made()}; } else { return ${made()}; }`,
      () => `switch (${on()}) { case ${this.mask()}: return ${made()}; case ${this.mask()}: ${r.chance(0.5) ? `return ${made()};` : ""} default: ${r.chance(0.5) ? `return ${made()};` : ""} }`, () => `while (${t()}) { if (--fuel < 0) return ${made()}; flags ${r.pick(["&=", "^=", "|="])} ${this.mask()}; }`, () => `const ${`t${this.n++}`} = ${t()} ? ${made()} : undefined;`])();
    return `function make${this.i}(flags: any): any { if (--fuel < 0) return undefined; const own = flags & ~${this.mask()}; ${Array.from({ length: 1 + r.below(4) }, step).join(" ")} return ${r.chance(0.8) ? made() : "undefined"}; }`;
  }
  statement(d) {
    const r = this.r, x = r.pick(this.xs), y = r.pick(this.xs), b = () => `{ ${this.statement(d - 1)} ${r.chance(0.5) ? this.statement(d - 1) : ""} }`;
    return r.pick([
      () => `${x}.flags ${r.pick(["|=", "|=", "&=", "^=", "="])} ${this.num()};`, () => `${x}.flags ${r.pick(["|=", "|=", "&=", "^=", "="])} ${this.num()};`, () => `${x}.${r.pick(["flags", "kind"])} = ${this.num()};`, () => `${x} = ${y};`, () => `${x} = make${this.i}(${this.num()});`, () => `${x} = make${this.i}(${this.mask()});`,
      () => `${this.see(`make${this.i}(${this.mask()})`)};`, () => `${this.see(`make${this.i}(${this.num()})`)};`, () => `n = ${this.num()};`, () => `${x}.next = ${y};`, () => `${x} = ${y}.next ?? ${x};`, () => `mark${this.i}(${x}, ${this.num(1)});`, () => `[${x}, ${y}] = [${y}, ${x}];`,
      () => `${this.see(`${x}.flags`)};`, () => `${this.see(`${this.num()}`)};`, () => `${this.see(x)};`,
      ...(d > 0 ? [() => `if (${this.test(x)}) { ${this.see(x)}; ${this.statement(d - 1)} ${this.see(x)}; } else { ${this.see(x)}; }`, () => `if (${this.test(x)}) { ${this.see(x)}; ${this.see(`${x}.flags`)}; } ${this.see(x)};`, () => `if (!(${this.test(x)})) { ${this.see(x)}; } else ${b()}`, () => `for (const x${this.n} of all) { ${this.inner(`x${this.n++}`, d)} }`, () => `for (let k${this.n} = 0; k${this.n} < 2; k${this.n++}++) ${b()}`,
        () => `{ const q = ${this.num()}; if (${this.test(x)}) { ${this.see("q")}; ${this.see(x)}; } ${this.statement(d - 1)} }`, () => `${this.see(`${this.test(x)} ? ${x} : undefined`)};`, () => `${this.see(`(${this.test(x)}) && ${x}`)};`] : []),
    ])();
  }
  inner(x, d) { this.xs.push(x); const s = `if (--fuel < 0) break; ${this.statement(d - 1)} if (${this.test(x)}) { ${this.see(x)}; }`; this.xs.pop(); return s; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.n = 0; this.ids = new Set(); this.xs = ["a", "b", "s.o"];
    const classes = Array.from({ length: 4 }, (_, k) => `class K${i}_${k} extends ${k > 1 && r.chance(0.3) ? `K${i}_${r.below(k)}` : "P"} { ${r.chance(0.3) ? `kind: number = ${this.mask()};` : ""} ${r.chance(0.4) ? `constructor(flags: any) { super(flags ${r.pick(["|", "&", "^"])} ${this.mask()}); }` : ""} }`).join(" ");
    const body = Array.from({ length: 5 + r.below(6) }, () => `try { ${this.statement(2)} } catch { }`).join(" "), make = this.choose();
    const turn = `function turn${i}(x: any, n: number): number { if (--fuel < 0) return 0; ${r.pick([`x.flags |= n; return ${this.bit()};`, "return x.flags;", `const old = x.flags; x.flags = n; return old;`, "return n;"])} } function mark${i}(x: any, n: number): void { x.flags ${r.pick(["|=", "&=", "^="])} n; ${r.chance(0.4) ? `x.flags &= ~${this.mask()};` : ""} }`;
    const text = `${classes} let t${i} = 0; const c${i} = (): boolean => (t${i}++ & 1) === 0; function has${i}(x: any, m: number): boolean { return ${r.pick(["(x.flags & m) !== 0", "(x.flags & 2) !== 0", "x.flags >= 4", "(x.kind & 1) === 0"])}; } ${turn}\n${make}\n` +
      `function s${i}(n: number, q: any): void { const all: any[] = [${Array.from({ length: 4 }, (_, k) => `new K${i}_${k}(${r.chance(0.8) ? this.mask() : `given.${r.pick(["n", "half", "text", "none"])}`})`).join(", ")}]; let a: any = all[0], b: any = all[${r.below(4)}]; const s: any = { o: all[${r.below(4)}] }; ${body} ${this.see("a")}; ${this.see("a.flags")}; ${this.see("s.o")}; }`;
    return { text, call: `for (const q of [0, 1, 5, undefined]) { fuel = 60; try { s${i}(q ?? 3, q); } catch { } }`, ids: this.ids };
  }
}
