// open: 4:11, 4:34, 5:11, 7:7, 11:33, 12:7, 12:29, 13:30, 13:99, 16:7, 16:25, 16:41, 16:57, 16:76, 16:95, 16:111, 16:139, 16:161, 22:9, 22:45, 22:59, 22:84, 26:66, 26:78, 27:37, 27:59, 27:80, 29:16, 30:17, 32:112, 32:157, 33:44, 35:41, 38:39, 38:54, 38:74, 38:116, 38:116, 38:130, 41:42, 42:7, 43:41
// What `JSON.parse` gives is primitives, plain objects and arrays, and nothing else: so the methods of an array in it are an
// array's, and no function that they are given gets out. What the program stores in it is there afterwards.
class A { a: number; constructor(a = 1) { this.a = a; } }
class B { b = 2; }
const text = '{"list":[{"n":1},{"n":2}],"text":"t","none":null,"constructor":[3]}', j: any = JSON.parse(text);
const made: A = j.list.map((x: any) => new A(x.n))[1], first: A | undefined = j.list.map((x: any) => new A(x.n)).find((a: A) => a.a > 1);
console.log(made, first, j.list.length, typeof j.text, j.none);
if (typeof j.list === "function") { const never: A = j.list(new B()); console.log(never); }
try { j.text(new B()); } catch (e) { console.log(e instanceof TypeError); }
for (const x of j.list) { const a: A = x; console.log(a); }
const c: A = j.constructor, none: A | undefined = j.none; console.log(c, none);
j.list.push(new A(5)); const last: A = j.list.at(-1), other: any = JSON.parse('{"kept":5}').kept, one: B = other; console.log(last, one);
// of a text that is written out it is known what it says
const w: any = JSON.parse('{"list":[{"n":1},[true]],"text":"t","none":null}'); w.kept = new B(); w.list.push(new A(6));
const kept: B = w.kept, w1: A = w.kept, w2: A = w.list, w3: A = w.list[0], w4: A = w.list[1], w5: A = w.text, w6: A | undefined = w.none, w7: A = w.list[1][0], w8: A = w.list[0].n;
console.log(kept, w1, w2, w3, w4, w5, w6, w7, w8);
try { JSON.parse('{"a"').b; } catch (e) { console.log(e instanceof SyntaxError); }
// each value is given to the second argument, with what holds it and the text it was read from, and what that makes of it
// stands there
const by = function (this: any, name: string, value: any, from: any): any {
  const holder: A = this, k: string = name, v: A = value, source: A = from.source, f: A = from;
  console.log(holder, k, v, source, f);
  return name === "x" ? new B() : value;
};
const r: any = JSON.parse('{"x":1,"y":[{"x":[2]}]}', by as any), x: B = r.x, y: A = r.y[0].x;
console.log(x, y, JSON.parse("[1]", 5 as any), JSON.parse({ toString() { const o: A = this as any; console.log(o === (0 as any)); return "[6]"; } } as any));
// (any text may have each of these names in it, and a null)
class Told { m(b: B): void { console.log(b instanceof B); } }
class Asked { m(b: B): void { console.log(b instanceof B); } }
const all1: any = JSON.parse('{"constructor":{"n":1},"none":null}'.trim(), (_, v: any) => (v?.n === 1 ? new Told() : v)), all2: any = JSON.parse('{"prototype":{"n":2}}'.trim(), (_, v: any) => (v?.n === 2 ? new Asked() : v));
{ const c: any = all1.constructor, p: any = all2.prototype; console.log(all1.none); if (c instanceof Told) c.m(new A() as any); if (p instanceof Asked) p.m(new A() as any); }
try { JSON.parse("{"); } catch (e) { const s: SyntaxError = e as any; console.log(s instanceof SyntaxError); }
// the variables of the environment are texts, whoever has stored there; and what they are taken from asks for the texts
process.env.HERE = { toString() { const o: A = this as any; console.log(typeof o); return "here"; } } as any;
let name = "HE"; name += "RE";
const all: any = { ...process.env }, { HERE, ...others } = process.env, e: any = process.env;
const texts: any[] = [all.HERE, HERE, Object.entries(process.env).find(([k]) => k === "HERE")![1], others.HERE, ...Object.values(process.env).filter((v) => v === "here")];
for (const t of texts) if (typeof t === "object") { const never: A = t; console.log(never); }
// (one gets hold of them all here, and what it stores there, anybody may find under any name)
process.env[name] = { toString() { const o: A = this as any; console.log(typeof o); return "there"; } } as any; e[name + 2] = new B();
const own: A = process.env.toString as any; console.log(texts, e.HERE, process.env[name + 2], delete process.env[name], typeof own);
if (typeof e.HERE === "object") { const never: A = e.HERE; console.log(never); }
