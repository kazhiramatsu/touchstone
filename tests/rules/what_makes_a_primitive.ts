// open: 7:70, 7:82, 7:94, 8:38, 11:7, 12:7, 12:23, 13:7, 14:100, 15:7, 15:63, 15:242, 17:129, 21:79, 21:104, 21:112, 21:143, 21:158, 21:169, 21:180, 21:220, 24:154, 25:147
// Who needs a primitive asks an object for `[Symbol.toPrimitive]` first, with what it would like to have, and calls it.
class A { a = 1; }
class B { b = 2; }
let got: any = new A(), who: any = new A(), how: any;
class C { [Symbol.toPrimitive](hint: any): any { got = new B(); who = this; how = hint; return hint === "number" ? 1 : "text"; } }
const c: any = new C(), texts: string = `${c}${c + ""}${String(c)}`, x: A = got, y: A = who, n: number = +c; console.log(texts, x, y === c, n, how);
const kept: any = { text: new B() }, z: A = kept[c]; console.log(z);
// of a literal, of a function, of a class, given by a getter, by an assignment, by a definition, by a name of the symbol's
const of = (o: any): any => { got = new A(); void `${o}`; const g: any = got; return g; };
const o: A = of({ [Symbol.toPrimitive]: () => { got = new B(); return 1; } }), f: any = (): any => 1; f[Symbol.toPrimitive] = (): any => { got = new B(); return 1; };
const ofF: A = of(f), ofC: A = of(class { static [Symbol.toPrimitive](): any { got = new B(); return 1; } }); console.log(o, ofF, ofC);
const by: A = of({ get [Symbol.toPrimitive]() { return (): any => { got = new B(); return 1; }; } }); console.log(by);
const later: any = { }; later[Symbol.toPrimitive] = (): any => { got = new B(); return 1; }; const l: A = of(later), P = Symbol.toPrimitive; console.log(l);
const p: A = of({ [P](): any { got = new B(); return 1; } }), q: A = of({ [P]: (): any => { got = new B(); return 1; } }), d: any = { }; Object.defineProperty(d, Symbol.toPrimitive, { value: (): any => { got = new B(); return 1; } }); const def: A = of(d); console.log(p, q, def);
// (where there is one the two others are not asked, but nobody here follows which object has one)
let other: any = new A(); void `${{ [Symbol.toPrimitive]: () => 1, toString() { other = new B(); return ""; } } as any}`; const out: A = other; console.log(out);

// what it is called with is one of three texts
let hints: string = "", hint: any = new B(); class H { [Symbol.toPrimitive](h: string): any { hints += h[0]; hint = h; return 1; } } const h: any = new H();
void [`${h}`, h + 1, -h, h == 1, h < 1, h * 2, String(h), Number(h), new Date(h), [h].join(), Math.max(h), { }[h as string], h in { }, BigInt(h), "a".repeat(h), Symbol(h)]; const said: string = hint; console.log(hints, said.length);

// a date has one of its own: it asks for the two others, also those of a class below, and of whatever it is borrowed for
class Day extends Date { override toString(): string { got = this; return "day"; } } got = new A(); const day = new Day(0); console.log(`${day}`); const today: A = got; console.log(today === day as any);
got = new A(); const borrowed: any = (Date.prototype as any)[Symbol.toPrimitive].call({ toString() { got = new B(); return "own"; } }, "string"), b: A = got; console.log(borrowed, b);
const its: any = (new Date(0) as any)[Symbol.toPrimitive]("number"); console.log(its);
// in part: 25:39
