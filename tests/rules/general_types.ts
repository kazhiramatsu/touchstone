// open: 8:7, 8:49, 8:94, 9:33, 9:79, 14:7, 30:7, 32:7, 37:7, 39:20, 46:7, 47:12, 47:17, 47:36, 50:12, 50:37, 55:7
// General TypeScript types: primitives, literals, strict null/undefined narrowing, interfaces, born/delete, dense/sparse arrays, tuples, and discriminated unions.
class A { a = 1; }
class B { b = "b"; }

// primitives and literals
const nOk: number = 1 + 2, sOk: string = "hi", bOk: boolean = true, biOk: bigint = 1n, syOk: symbol = Symbol("x");
const nBad: number = "no" as any, litOk: 1 = 1, litBad: 1 = 2 as any, strLitOk: "ok" = "ok", strLitBad: "ok" = "no" as any;
const objOk: object = { x: 1 }, objBad: object = 5 as any, nonNullOk: {} = 5, nonNullBad: {} = null as any;
console.log(nOk, sOk, bOk, biOk, typeof syOk, nBad, litOk, litBad, strLitOk, strLitBad, objOk.toString(), objBad, nonNullOk, nonNullBad);

// strict null / undefined and narrowing
const maybeA: A | undefined = Math.random() < 2 ? new A() : undefined;
const strictABad: A = maybeA as any;
if (maybeA !== undefined) { const ok: A = maybeA; console.log(ok.a); }
const maybeNull: A | null = Math.random() < 2 ? new A() : null;
if (maybeNull !== null) { const ok: A = maybeNull; console.log(ok.a); }
const nullish: A | null | undefined = Math.random() < 2 ? new A() : Math.random() < 2 ? null : undefined;
if (nullish != null) { const ok: A = nullish; console.log(ok.a); }
if (nullish) { const ok: A = nullish; console.log(ok.a); }
const coalesced: A = nullish ?? new A();
console.log(strictABad, coalesced.a);

// structural interfaces, Readonly, Partial, Record, recursive interfaces
interface Node { val: number; next?: Node; }
const leaf: Node = { val: 1 };
const chain: Node = { val: 2, next: leaf };
const ro: Readonly<Node> = chain;
const part: Partial<Node> = {};
const badNode: Node = { val: "oops" } as any;
const recOk: Record<string, number> = { a: 1, b: 2 };
const recBad: Record<string, number> = { a: "no" } as any;
console.log(ro.val, part.val, badNode, recOk.a, recBad);

// object literal born properties and delete
const box: { x: number } = { x: 10 };
const boxDel: { x: number } = { x: 10 };
delete (boxDel as any).x;
console.log(box.x, boxDel.x);

// dense vs sparse arrays and .length
const dense: number[] = [1, 2, 3];
dense.push(4);
const len: number = dense.length;
for (const x of dense) { const y: number = x; console.log(y); }
const sparseLit: number[] = [1, , 3] as any;
for (const x of sparseLit) { const y: number = x; console.log(y); }
const deletedArr: number[] = [1, 2];
delete (deletedArr as any)[0];
for (const x of deletedArr) { const y: number = x; console.log(y); }
console.log(len);

// tuples
const tupOk: [number, string] = [1, "a"];
const tupBad: [number, string] = ["a", 1] as any;
const varTupOk: [number, ...string[]] = [1, "a", "b"];
console.log(tupOk.length, tupBad, varTupOk.length);

// property narrowing (Test.prop)
type Tagged = { v: string } | { v: A } | { v: number[] } | { v: number | undefined };
const items: Tagged[] = [{ v: "s" }, { v: new A() }, { v: [1] }, { v: undefined }];
for (const it of items) {
  if (typeof it.v === "string") { const s: { v: string } = it; console.log(s.v.length); }
  if (it.v instanceof A) { const a: { v: A } = it; console.log(a.v.a); }
  if (Array.isArray(it.v)) { const arr: { v: number[] } = it; console.log(arr.v.length); }
}
