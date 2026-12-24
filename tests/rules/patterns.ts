// open: 8:9, 8:15, 9:9, 9:18, 9:45, 9:51, 10:9, 10:11, 11:9, 11:15, 11:25, 11:26, 11:30, 13:11, 13:19, 14:17, 14:24, 14:25, 16:9, 16:10, 16:15, 16:18, 16:54, 16:73, 17:9, 17:10, 17:16, 17:17, 17:20, 18:9, 18:39, 19:9, 19:10, 21:17, 21:23, 21:47, 21:48, 21:63, 21:71, 21:73, 23:15, 23:16, 23:18, 24:23, 24:25, 24:55, 24:58, 24:87, 25:12, 25:18, 25:26, 25:26, 26:13, 26:16, 27:65, 27:76, 28:10, 28:11, 28:15, 28:17, 28:30, 28:30, 30:5, 30:15, 30:25, 31:76, 31:94, 31:99, 33:96, 33:111, 33:126, 33:141, 34:34, 34:53, 34:73, 35:42, 36:39
// What a pattern takes out of a value, and where it goes. What is called `ok` is an A, and what is called `no` a B.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), none: any = undefined, key: string = "k", text = (): any => "xy";
// by name, under another name, by a name in brackets, by a number, by a computed one, deep inside, and what is not there
const o: any = { ok: a, no: b, "two words": a, 3: b, k: a, in: { ok: a, no: [b, a] } };
{ const { ok, no }: { ok: A; no: A } = o; void [no, ok]; }
{ const { ok: x, "no": y, ["two words"]: z, 3: w, missing }: Record<string, A> = o; void [x, y, z, w, missing]; }
{ const { [key]: x }: Record<string, A> = { k: b, ok: a } as any; void x; } { const { 1n: x, 0x10n: ok }: any = { 1: b, 16n: a }; void [x, ok]; }
{ const { in: { ok, no: [no, yes] } }: { in: { ok: A; no: A[] } } = o; void [ok, no, yes]; }
// what stands in is there where nothing is (as far as the rules know, that can be everywhere)
{ const { ok = b, none: x = b, no: y = a }: { ok?: A; none?: A; no?: A } = { ok: a }; void [ok, x, y]; }
{ const [x = a, y = b, [z] = [b]]: [A?, A?, A[]?] = [a, none]; void [x, y, z]; }
// by the index, over a hole, and the rest; a string gives characters, and something from outside what is outside
{ const [x, , y, ...more]: A[] = [a, b, a, b]; const m: A | undefined = more[0]; void [x, y, m]; }
{ const [x, ...[y, z]]: [A, A, A] = [a, a, b]; void [x, y, z]; }
{ const [x, y]: any[] = text(); const z: A = x; void [y, z]; }
{ const [x]: A[] = JSON.parse("[1]"); void x; }
// where patterns stand
function params({ ok, no }: { ok: A; no: A }, [x]: A[] = [b], { deep: { it } = { it: a } }: { deep?: { it: A } } = {}): void { void [ok, no, x, it]; }
params(o); params(o, [a], { deep: { it: b } });
const arrow = ({ ok }: { ok: A }): A => ok; arrow({ ok: a }); arrow({ ok: b });
class C { constructor({ ok }: { ok: A }) { void ok; } m([x]: A[]): A { return x!; } } new C({ ok: b }).m([a]);
for (const { ok, no } of [o] as { ok: A; no: A }[]) void [ok, no];
for (const [i, x] of [[1, a], [2, a]] as [number, A][]) void [i, x];
try { throw { ok: a, no: b }; } catch ({ ok, no }: any) { const x: B = no, y: A = no; void [x, y, ok]; }
for (var [v1, { ok: v2 }] of [[b, o]] as [A, { ok: A }][]) { } void [v1!, v2!];
// on the left of an assignment, with anything that can be assigned; its value is all that stood on the right
let p: A = a, q: A = a, r: B = b, s: any;
[p, r] = [a, b]; ({ ok: p, no: r } = o); ({ p, r = b } = { p: a } as any); [p, r] = [p, r]; [[p], { r }] = [[a], { r: b }];
[q] = [b];
const held: any = { f: a }; [held.f, held["g"], held[key], ...held.more] = [a, b, a, b]; const f: A = held.f, g: A = held.g, k: A = held.k, more: A = held.more[0];
const all: any = ([s] = [b, a]), first: A = all[0], second: A = all[1], it: A = s;
for ([s, { ok: p }] of [[b, o]]) { const x: A = s; void x; } for ({ no: s } of [o]) { }
try { throw 1; } catch (e) { { const [e]: A[] = [a]; void e; } }          // (another e, in a block of its own)
console.log("", p, q, r, f, g, k, more, first, second, it);
