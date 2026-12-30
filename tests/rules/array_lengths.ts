// open: 4:13, 67:7, 68:7, 73:7, 75:7, 77:7, 79:7, 84:7, 85:12, 85:32, 90:7, 91:12, 91:30, 95:7, 96:7, 96:20, 97:12, 97:17, 97:33, 107:7, 108:7, 108:18, 109:7, 110:7, 110:22, 111:7, 111:22, 117:12, 117:33, 118:7, 119:1, 120:1, 122:12, 122:17, 122:38, 123:7, 125:7, 125:23, 126:7, 127:1, 128:1, 130:12, 130:17, 130:38, 135:34, 140:7, 142:7, 143:7, 145:7, 145:25, 149:7, 151:7, 151:23, 152:12, 152:17, 152:34, 156:7, 156:21
// Array initial lengths, shrinking vs sparsity, and tuple/map destructuring.
class A { a = 1; }
class Esc { e = 1; }
const a = new A();
const esc = new Esc();
const useA = (x: A): number => x.a;
const useNum = (x: number): number => x + 1;
const useStr = (x: string): number => x.length;

// --- PROVED ---
// 1. Array literals & destructuring
const tup: [A, string] = [a, "ok"];
console.log(useA(tup[0]), useStr(tup[1]));
const [d0, d1] = tup;
console.log(useA(d0), useStr(d1));

// 2. Leading elements before spread
const rest: A[] = [];
rest.push(a);
const withSpread: A[] = [a, a, ...rest];
console.log(useA(withSpread[0]!), useA(withSpread[1]!));

// 3. Map, Object.entries, Array.entries
const map = new Map<string, A>([["k", a]]);
for (const [mk, mv] of map) console.log(useStr(mk), useA(mv));
for (const [mk, mv] of map.entries()) console.log(useStr(mk), useA(mv));
const rec: { [k: string]: A } = { x: a };
for (const [ok, ov] of Object.entries(rec)) console.log(useStr(ok), useA(ov));
for (const [idx, ev] of [a, a].entries()) console.log(useNum(idx), useA(ev));

// 4. Array.of, multi-arg Array, JSON.parse constant, tagged template
const of2 = Array.of(a, a);
console.log(useA(of2[0]!), useA(of2[1]!));
const arr2 = Array(a, a);
console.log(useA(arr2[0]!), useA(arr2[1]!));
const parsed = JSON.parse('[1, "two"]') as [number, string];
console.log(useNum(parsed[0]), useStr(parsed[1]));
const tag = (ss: TemplateStringsArray, _v: number): number => {
  const raw: readonly string[] | undefined = ss.raw;
  return useStr(ss[0]!) + useStr(ss[1]!) + (raw ? useStr(raw[0]!) : 0);
};
console.log(tag`hello${1}world`);

// 5. Dense arrays remain dense (no undefined holes in iteration) after pop/shift/splice/length=0/reverse/sort/push/unshift
const densePop: A[] = [a, a];
densePop.pop();
for (const x of densePop) console.log(useA(x));
const denseShift: A[] = [a, a];
denseShift.shift();
for (const x of denseShift) console.log(useA(x));
const denseSplice: A[] = [a, a];
denseSplice.splice(0, 1);
for (const x of denseSplice) console.log(useA(x));
const denseZero: A[] = [a, a];
denseZero.length = 0;
denseZero.push(a);
for (const x of denseZero) console.log(useA(x));
const rev: A[] = [a, a];
rev.reverse();
rev.unshift(a);
rev.fill(a);
console.log(useA(rev[0]!), useA(rev[1]!));

// --- ADVERSARIAL (MUST STAY OPEN) ---
// 6. Out-of-bounds literal index (and element at/after spread)
const oob: A = ([a, a] as A[])[2]!;
const oobSpread: A = withSpread[2]!;
console.log(oob, oobSpread);

// 7. Initial length lost after pop / shift / splice / length = 0
const popped: A[] = [a]; popped.pop();
const popped0: A = popped[0]!;
const shifted: A[] = [a]; shifted.shift();
const shifted0: A = shifted[0]!;
const spliced: A[] = [a]; spliced.splice(0, 1);
const spliced0: A = spliced[0]!;
const zeroed: A[] = [a]; zeroed.length = 0;
const zeroed0: A = zeroed[0]!;
console.log(popped0, shifted0, spliced0, zeroed0);

// 8. Non-zero length assignment marks array sparse (both [0] and for-of)
const grown: A[] = [a]; grown.length = 3;
const grown0: A = grown[0]!;
for (const x of grown) { const v: A = x; console.log(v); }
console.log(grown0);

// 9. delete marks array sparse
const del: A[] = [a]; delete (del as any)[0];
const del0: A = del[0]!;
for (const x of del) { const v: A = x; console.log(v); }
console.log(del0);

// 10. Sparse literal
const sparse: A[] = [a, , a] as any;
const sparse0: A = sparse[0]!;
for (const x of sparse) { const v: A = x; console.log(v); }
console.log(sparse0);

// 11. Behind a spread the literal has its elements all the same
const empty: A[] = [];
const afterSpread: A[] = [...empty, a];
const afterSpread0: A = afterSpread[0]!;
console.log(afterSpread0);

// 12. new Array(2) and Array.of(...xs)
const arrN: A[] = new Array(2);
const arrN0: A = arrN[0]!;
const ofSpread = Array.of(...empty);
const ofSpread0: A = ofSpread[0]!;
const ofSpread4: A = Array.of(...[a])[4]!;
console.log(arrN0, ofSpread0, ofSpread4);

// 13. Object.defineProperty & Reflect.set on array elements (past length, after pop, setter-only)
const defFar: A[] = [a];
Object.defineProperty(defFar, 5, { value: a, configurable: true, enumerable: true, writable: true });
for (const x of defFar) { const v: A = x; console.log(v); }
const defAfterPop: A[] = [a, a];
defAfterPop.pop();
defAfterPop.pop();
Object.defineProperty(defAfterPop, 1, { value: a, configurable: true, enumerable: true, writable: true });
for (const x of defAfterPop) { const v: A = x; console.log(v); }
const defSetter: A[] = [a];
Object.defineProperty(defSetter, 0, { set(_v: unknown) {}, configurable: true });
const defSetter0: A = defSetter[0]!;
const refAfterPop: A[] = [a, a];
refAfterPop.pop();
refAfterPop.pop();
Reflect.set(refAfterPop, 1, a);
for (const x of refAfterPop) { const v: A = x; console.log(v); }
const refRecv: unknown[] = [1, 2];
refRecv.pop();
refRecv.pop();
Reflect.set({}, 1, 3, refRecv);
for (const x of refRecv) { const v: number = x as any; console.log(v); }
console.log(defSetter0);

// 14. Borrowed Array.prototype.pop.call and fill() without argument
const borrowedPop: A[] = [a];
const popFn = Array.prototype.pop;
if (popFn) popFn.call(borrowedPop);
const borrowedPop0: A = borrowedPop[0]!;
const filledUndef: A[] = [a];
(filledUndef as any).fill();
const filledUndef0: A = filledUndef[0]!;
console.log(borrowedPop0, filledUndef0);

// 15. Escaped array to outside code (isolated class Esc so A stays clean)
const escaped: Esc[] = [esc];
(new Function("x", "x.pop()"))(escaped);
const escaped0: Esc = escaped[0]!;
for (const x of escaped) { const v: Esc = x; console.log(v); }
console.log(escaped0);

// (which of them stand in front of a spread is not told apart)
const ofBefore: A = Array.of(a, ...empty)[0]!;
console.log(ofBefore);
