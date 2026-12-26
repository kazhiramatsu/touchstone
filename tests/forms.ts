// Every way to write a type that comes down to a class, at every kind of place.    node tests/forms.ts [FORM...]
//
// Each program puts a `B` where a type asks for an `A`, once at each place, and runs. A place that tests/lies.ts sees go
// wrong has to be reported, and at each place something has to go wrong: a place that the program misses tests nothing.
// A new kind of place, or a new way for a type to name a class, gets a line here.
import { fileURLToPath } from "node:url";
import { load, position } from "../src/check.ts";
import { checkKept as checkSource } from "./kept.ts";
import { lies, silent } from "./lies.ts";
import { shared } from "./share.ts";

const HEAD = `class A { a: string = "a"; m(): string { return this.a; } }
class B { b: string = "b"; }
class Sub extends A { s: number = 1; }
class Box<T> { v: T | undefined = undefined; constructor(v?: T) { this.v = v; } }
type Alias = A;
type Id<T> = T;
interface HasA { a1: A; f: (x: A) => A; }
const anA: A = new A();
function mk(): A { return new A(); }
interface WithA extends A { extra?: number; }
declare class Elsewhere { e: string; }
const bad: any = new B(), say = (n: number): void => { if (n < 0) console.log(n); };
`;
/** What names a class, and only that. */
const FORMS: Record<string, string> = {
  plain: "A", "or undefined": "A | undefined", "or null": "A | null", alias: "Alias", "a generic alias": "Id<A>", NonNullable: "NonNullable<A | undefined>",
  InstanceType: "InstanceType<typeof A>", "an interface's member": 'HasA["a1"]', ReturnType: "ReturnType<typeof mk>", Parameters: 'Parameters<HasA["f"]>[0]', Awaited: "Awaited<A>",
  typeof: "typeof anA", "and {}": "A & {}", "and a member": "A & { extra?: number }", Extract: "Extract<A | string, A>", Exclude: "Exclude<A | string, string>", "or a subclass": "A | Sub",
  "a subclass": "Sub", "a tuple's": "[A][0]", "an array's": "A[][number]", mapped: '{ [K in "x"]: A }["x"]', conditional: "string extends string ? A : never", "Partial's": 'Partial<{ q: A }>["q"]',
  "Required's": 'Required<{ q?: A }>["q"]', NoInfer: "NoInfer<A>", "a generic class's field": 'Box<A>["v"]', "Record's": 'Record<string, A>["k"]', inferred: "A[] extends (infer V)[] ? V : never",
  "a generic class": "Box<A>", "a generic class of one": "Box<Box<A>>", "two at once": "A & B", "one of two classes": "A | Box<A>", "a class that is not there": "Elsewhere", "an interface that extends it": "WithA",
};
/** A line for each kind of place; F is the type. `bad` goes where the type is asked. */
const PLACES = `function p1(x: F): void { say(1); } p1(bad);
function p2(x?: F): void { say(2); } p2(bad);
function p3(x: F = bad): void { say(3); } p3();
const v4: F = bad;
let v5: F; v5 = bad;
var v6: F = bad;
for (const v7 of [bad] as (F)[]) say(7);
let v8: F | undefined; v8 ??= bad;
export const v9: F = bad;
export let v10: F; v10 = bad;
function r11(): F { return bad; } r11();
const r12 = (): F => bad; r12();
class C13 { r(): F { return bad; } } new C13().r();
function r14(): F { return bad; } const v14 = r14();
class C15 { f: F = bad; } new C15();
class C16 { f!: F; } new C16().f = bad;
class C17 { constructor(public f: F) { } } new C17(bad);
(bad as F);
(<F>bad);
function g20<T>(x: T): void { say(20); } g20<F>(bad);
class G21<T> { constructor(x: T) { say(21); } } new G21<F>(bad);
class G22<T> { put(x: T): void { say(22); } } new G22<F>().put(bad);
const xs23: (F)[] = []; xs23.push(bad);
const xs24: (F)[] = []; xs24.unshift(undefined as any, bad);
const xs25: (F)[] = []; xs25.splice(0, 0, bad);
const xs26: (F)[] = [undefined as any]; xs26.fill(bad);
const xs27: (F)[] = []; say(xs27.indexOf(bad));
([bad] as (F)[]).forEach((x) => { say(28); });
const f29: (x: F) => void = (x: any) => { say(29); }; f29(bad);
class C30 { m(x: F): void { say(30); } } new C30().m(bad);
class C31 { constructor(x: F) { say(31); } } new C31(bad);
function o32(x: F): void; function o32(x: any): void { say(32); } o32(bad);
interface I33 { m(x: F): void } const i33: I33 = { m(x: any): void { say(33); } }; i33.m(bad);
const o34 = { m(x: F): void { say(34); } }; o34.m(bad);
(function (x: F): void { say(35); })(bad);
((x: F): void => { say(36); })(bad);
const f37: (...xs: [number, F]) => void = (n: any, x: any) => { say(37); }; f37(1, bad);
class D38 extends G21<F> { constructor() { super(bad); } } new D38();
const r40: () => F = () => bad; r40();
const o41: { r(): F } = { r() { return bad; } }; o41.r();
const t42: (this: F) => void = function () { say(42); }; [0].forEach(t42, bad);
const o43: { t(this: F): void } = { t() { say(43); } }; [0].forEach(o43.t, bad);
class G44<T> { v!: T; } class D44 extends G44<F> { } (new D44() as any).v = bad;
class G45<T> { v!: T; } const g45: G45<F> = new G45<F>(); g45.v = bad;
class G46<T> { v!: T; } const g46: G46<F> = new G46<F>(); g46["v"] = bad;
interface C47 { x: F } class C47 { } (new C47() as any).x = bad;
interface I48 { ["y"]: F } interface C48 extends I48 { } class C48 { } (new C48() as any).y = bad;
interface C49 { 0: F } class C49 { } (new C49() as any)[0] = bad;
type W50<T> = T extends (F) ? { v: T } : never; function f50<T>(o: W50<T>): void { const x = o.v; say(50); } f50<F>({ v: bad } as any);
let s51: any; (s51 as F) = bad;
const s52: any = {}; (<F>s52.x) = bad;
let s53: any; for ((s53 as F) of [bad]) say(53);
(bad satisfies F);
class C55 { [k: string]: F | undefined; } const c55: C55 = new C55(); c55["x"] = bad;
class C56 { [k: string]: F | undefined; } const c56: C56 = new C56(); c56.y = bad;
class C57 { [k: string]: F | undefined; } const c57: C57 = new C57(), k57: string = "z"; c57[k57] = bad;
function f58<T extends undefined>(o: { v: F | T }): void { const x = o.v; say(58); } f58<undefined>({ v: bad });
type N59<T> = T extends true ? undefined : null; function f59<T>(o: { v: F | N59<T> }): void { const x = o.v; say(59); } f59<true>({ v: bad });
const o62: { t(this: F): void; u: number } = { t(this: any): void { say(62); }, u: 1 }; o62.t(); o62["t"]();
function t63<T>(this: T): void { say(63); } const o63 = { t63, u: 1 }; o63.t63<F>();
function t64(this: F): void; function t64(this: any): void { say(64); } const o64 = { t64, u: 1 }; (o64.t64)();
function f60<T extends (F) | string>(o: { v: T & object }): void { const x = o.v; say(60); } f60<any>({ v: bad });
function f61<T extends (F) | string>(o: { v: T }): void { if (typeof o.v === "object") { const x = o.v; say(61); } } f61<any>({ v: bad });
class Q65 { constructor(x: F) { void x; } } class D65 extends Q65 { constructor(x: any) { super(undefined as any); say(65); } } const new65 = (K: typeof Q65): any => new K(bad); new65(D65);
class Q66 { constructor(x: F) { void x; } again(): any { return new (this.constructor as typeof Q66)(bad); } } class D66 extends Q66 { constructor(x: any) { super(undefined as any); say(66); } } new D66(1).again();
interface C67<T> { v?: T } class C67<T> { n: number = 0; } const c67: C67<F> = new C67<F>(); c67.v = bad;
class C68 { n: number = 0; } interface I68 extends C68 { link?: F } const i68: I68 = new C68(); i68.link = bad;
class C69 { n: number = 0; } const c69: C69 & { link?: F } = new C69(); c69["link"] = bad;
const f70: (...xs: [...number[], F]) => void = (n: any, x: any) => { say(70); }; f70(1, bad);
const f71: (...xs: [number, ...string[], F, boolean]) => void = (n: any, s: any, t: any, x: any) => { say(71); }; f71(1, "", "", bad, true);
const f72: (...xs: [number, F] | [number, F, string]) => void = (n: any, x: any) => { say(72); }; f72(1, bad);
const o73: Record<string, () => F> = { r() { return bad; } }; o73["r"]!();
const r74: (() => F) | string = () => bad; (r74 as any)();
const o75: { k: "a"; r(): F } | { k: "b"; r(): number } = { k: "a", r() { return bad; } }; (o75 as any).r();
const r76: { (x: number): F; (x: string): F } = (x: any) => bad; (r76 as any)(1);
const o77: { [k: string]: (this: F) => void } = { t() { say(77); } }; [0].forEach(o77["t"]!, bad);
var v78: any; var v78: F = bad;
function p79(x: any): void { var x: F; say(79); } p79(bad);
class C80 { x: any; x: F = bad; } new C80();
interface C81 { y: any } class C81 { y: F = bad; } new C81();
class C82 { constructor(public z: any) { } z: F; } new C82(bad);
const { x: v83 }: { x: F } = { x: bad };
const [v84]: (F)[] = [bad];
function p85({ x }: { x: F }): void { say(85); } p85({ x: bad });
function p86([x]: (F)[]): void { say(86); } p86([bad]);
const { y: v87 = bad }: { y?: F } = {};
for (const { x } of [{ x: bad }] as { x: F }[]) say(88);
for (const [k, x] of new Map<number, F>([[1, bad]])) say(89);
for (const x of new Set<F>([bad])) say(90);
let v91: F; [v91] = [bad];
let v92: F; ({ v92 } = { v92: bad });
let v93: F; for ([v93] of [[bad]]) say(93);
class C94 { f!: F; } const c94 = new C94(); [c94.f] = [bad];
class G95<T> { v!: T; } const g95 = new G95<F>(); ({ x: g95.v } = { x: bad });
new Map<number, F>().set(1, bad);
new Set<F>().add(bad);
new Map<number, F>([[1, bad]]).forEach((x) => say(98));
const [, ...[v99]]: [number, ...(F)[]] = [1, bad];
const { a: { b: v100 } }: { a: { b: F } } = { a: { b: bad } };
const { ["x"]: v101 }: { x: F } = { x: bad };
const i102: { [Symbol.iterator](): Iterator<F> } = new Set([bad]) as any; for (const x of i102) say(102);
var { v103 }: { v103: F } = { v103: bad };
const f104: (o: { x: F }) => void = ({ x }) => { say(104); }; f104({ x: bad });
let v105: F; [, [v105 = bad]] = [1, []];
let v106: any; [(v106 as F)] = [bad];
class C107 extends Map<number, F> { } new C107().set(1, bad);
try { throw { x: bad }; } catch ({ x }) { const v108: F = x; }
class P126 { r(): F { return undefined as any; } } class D126 extends P126 { override r() { return bad; } } new D126().r();
interface I127 { r(): F } class C127 implements I127 { r() { return bad; } } new C127().r();
function p129(...xs: (F)[]): void { say(129); } p129(bad);
function p130(n: number, ...xs: [string, F]): void { say(130); } p130(1, ...(["", bad] as [string, F]));
p131(1, ...([bad] as [F])); function p131(n: number, x: F): void { say(131); }
class G132<T> { constructor(n: number, x: T) { say(132); } } new G132<F>(...([1, bad] as [number, F]));
class G133<T> { put(...xs: T[]): void { say(133); } } new G133<F>().put(undefined as any, ...([bad] as (F)[]));
class D134 extends G21<F> { constructor(...xs: any[]) { super(...(xs as [F])); } } new D134(bad);
const xs135: (F)[] = []; xs135.push(...[bad]);
const f136: (...xs: (F)[]) => void = (...xs: any[]) => { say(136); }; f136(...([bad] as (F)[]));
const { n: n137, ...r137 }: { n: number; x: F } = { n: 1, x: bad }; const v137: F = r137.x;
const o138 = { ...({ x: bad } as { x: F }) }; const v138: F = o138.x;
interface P139 { x: F } class P139 { } class D139 extends P139 { get x(): any { return undefined; } set x(v: any) { say(139); } } const v139: P139 = new D139(); v139.x = bad;
class U140 { get x(): any { return undefined; } set x(v: any) { say(140); } } interface C140 { x: F } class C140 extends U140 { } new C140().x = bad;
const o141: { readonly x: F } = { get x() { return bad; } }; void o141.x;
const o142: { set x(v: F) } = { set x(v: any) { say(142); } }; o142.x = bad;
class C143 { static [k: string]: F; } C143.x = bad;
class C144 { } (C144 as typeof C144 & { z: F }).z = bad;
const f145: (...xs: [...number[], F]) => void = (...xs: any[]) => { say(145); }; f145(bad, ...([] as []));
abstract class P128<T> { abstract r(): T; } class D128 extends P128<F> { r() { return bad; } } new D128().r();
class C109 { get x(): F { return bad; } } void new C109().x;
class C110 { set x(v: F) { say(110); } } new C110().x = bad;
class C111 { #x!: F; put(): void { this.#x = bad; } } new C111().put();
class C112 { static x: F = bad; } void C112;
class C113 { static x: F; } C113.x = bad;
class C114 { static m(x: F): void { say(114); } } C114.m(bad);
class C115 { static r(): F { return bad; } } C115.r();
const C116 = class { f: F = bad; }; new C116();
const o117 = { get x(): F { return bad; } }; void o117.x;
const o118 = { set x(v: F) { say(118); } }; o118.x = bad;
class C119 { #m(x: F): void { say(119); } run(): void { this.#m(bad); } } new C119().run();
class G120<T> { set v(x: T) { say(120); } } const g120 = new G120<F>(); g120.v = bad;
class C121 { get x() { return bad; } set x(v: F) { } } void new C121().x;
class C122 { static x: F; } class D122 extends C122 { } D122.x = bad;
class C123 { static { const x: F = bad; } } void C123;
class C124 { m(x: F): void { say(124); } } class D124 extends C124 { override m(x: any): void { super.m(bad); } } new D124().m(1);
class C301 { f!: F; } class D301 extends C301 { put(): void { super.f = bad; } } new D301().put();
class C302 { set f(x: F) { say(302); } } class D302 extends C302 { put(): void { super.f = bad; } } new D302().put();
class C303 { static f: F; } class D303 extends C303 { static put(): void { super.f = bad; } } D303.put();
class C125 { static #x: F; static { this.#x = bad; } } void C125;
const f146: (this: F) => void = function () { say(146); }; f146.call(bad);
const f147: (this: F) => void = function () { say(147); }; f147.apply(bad);
const f148: (this: F) => void = function () { say(148); }; f148.bind(bad)();
class C149 { m(x: F): void { say(149); } } C149.prototype.m.apply(new C149(), [bad]);
class C150 { m(x: F): void { say(150); } } Reflect.apply(C150.prototype.m, new C150(), [bad]);
abstract class C39 { abstract m(x: F): void; } class D39 extends C39 { m(x: any): void { say(39); } } const c39: C39 = new D39(); c39.m(bad);`;
/** The object of a member access, for the types whose values have a member \`a\` or \`m\`. */
const OBJECTS = `say((o.q! as any) === 1 ? 1 : 2); o.q!.a;
o.q!["a"];
o.q!.a = "z";
o.q!["a"] = "z";
o.q!.a += "z";
o.p?.a;
o?.p?.a;
o.q!.m?.();
o.p?.m?.();
(o.q)!.a;
for (const x of xs) x!.a;
xs[0]!.a;
{ const { a } = o.q!; }
{ let a: any; ({ a } = o.q!); }
{ const [x] = xs, { a } = x!; }
for (const { a } of xs as NonNullable<F>[]) say(1);
{ let a: any; for ({ a } of xs as NonNullable<F>[]) say(2); }
(({ a }: NonNullable<F>): void => { })(o.q!);
{ const { q: { a } } = o as { q: NonNullable<F> }; }
{ let a: any; ({ q: { a } } = o as { q: NonNullable<F> }); }
{ let a: any; for ([, { a }] of [["x", o.q]] as (["x", NonNullable<F>] | ["y", NonNullable<F>])[]) say(3); }
{ let a: any; [{ a } = o.q!] = [] as NonNullable<F>[]; }
{ let a: any; ({ 0: { a } } = xs as NonNullable<F>[]); }
{ let a: any; [...[{ a }]] = xs as NonNullable<F>[]; }
{ let a: any; [{ a }] = xs as [NonNullable<F>] | [NonNullable<F>, number]; }
{ const k = "q"; let a: any; ({ [k]: { a } } = o as { q: NonNullable<F> }); }
void { ...o.q! };
{ const { ...r } = o.q!; }
{ let r: any; ({ ...r } = o.q!); }
try { for (const x of { [Symbol.iterator]: () => o.q! } as any as { [Symbol.iterator](): NonNullable<F> }) say(4); } catch { }
for (const x of { [Symbol.iterator]: () => ({ n: 0, next(): any { return this.n++ ? { done: true } : o.q!; } }) } as any as { [Symbol.iterator](): { next(): NonNullable<F> } }) say(5);`;
const NO_A = ["a generic class", "a generic class of one", "two at once", "one of two classes", "a class that is not there"];

/** The programs by their names: for each form one with the places, and one with the objects of member accesses. */
export const formPrograms = new Map(Object.entries(FORMS).flatMap(([name, form]): [string, string][] => {
  const written = (lines: string): string => HEAD + lines.replace(/\bF\b/g, form) + "\n";
  return [[`${name} (\`${form}\`)`, written(PLACES)], ...(NO_A.includes(name) ? [] : [[`${name} (\`${form}\`), objects`, written(`const o: { q: F; p?: F } = { q: bad, p: bad }, xs: (F)[] = [bad];\n${OBJECTS}`)] as [string, string]])];
}));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2), asked = [...formPrograms].filter(([what]) => !only.length || only.some((x) => what.includes(x)));
  let bad = 0, told = 0;
  await shared(asked.length, (k) => {
    const [what, text] = asked[k]!, { program, source } = load("forms.ts", text), r = checkSource(program, source), first = HEAD.split("\n").length, fails: string[] = [], fail = (why: string): void => { fails.push(`${what}: ${why}`); };
    if (r.status === "cannot tell") { fail(`cannot tell: ${r.fault ?? r.gaps.map((g) => `${position(g.node)} ${g.why}`)[0]}`); return { fails, told: 0 }; }
    const found = lies(program, source), wrong = new Set(found.lies.map((l) => Number(position(l.node).split(":")[0])));
    if (found.error) fail(`the program ends early: ${found.error}`);
    for (const l of silent(r, found.lies, program)) fail(`the ${l.kind} at ${text.split("\n")[Number(position(l.node).split(":")[0]) - 1]} was ${l.seen}, and nothing is said of it`);
    text.split("\n").forEach((t, i) => { if (i + 1 >= first && t && !t.startsWith("const o:") && !wrong.has(i + 1)) fail(`nothing goes wrong in: ${t}`); });
    return { fails, told: found.lies.length };
  }, (made) => { told += made.told; for (const f of made.fails) { bad++; console.log(`FAIL  ${f}`); } });
  console.log(`${asked.length} programs, ${told} places with a value that their type does not have, ${bad} failures`);
  process.exitCode = bad ? 1 : 0;
}
