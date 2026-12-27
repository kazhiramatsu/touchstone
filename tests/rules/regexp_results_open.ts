// open: 5:11, 9:26, 12:53, 12:69, 15:54, 19:9, 19:35, 24:26, 29:11, 30:11, 32:16, 32:33, 35:28, 38:11, 40:16, 40:41, 47:26, 50:26, 52:51, 57:9, 58:9, 65:27, 67:27, 69:27, 75:7, 76:57, 76:75, 78:7, 79:56, 79:74, 81:7, 82:59, 82:77, 84:7, 85:22, 86:4, 87:9, 87:39, 87:39, 91:7, 92:22, 92:40, 92:58, 95:7, 96:7, 97:7, 98:7, 99:7, 100:7, 101:7, 102:7, 108:27, 110:27, 110:55, 118:9, 125:7, 126:7, 131:7, 134:7, 136:32, 136:32, 138:7, 138:20, 141:7, 143:31, 143:31, 145:7, 145:19, 151:7, 151:60, 157:9, 163:7
// Adversarial cases for RegExp exec, match, matchAll, and search: every case below has a real runtime counterexample
// (unmatched capturing group, global match without index, dynamic flags, mutated result array, own exec, shadowed RegExp).
class A { a = 1; }
class B { b = 2; }

// Unmatched capturing groups produce undefined
const g1 = /(a)(b)?/.exec("a");
if (g1 !== null) { const badG1: string = g1[2]; console.log(badG1); }

const g2 = /(?<x>a)(?<y>b)?/.exec("a");
if (g2 !== null && g2.groups !== undefined) { const badG2: string = g2.groups.y; console.log(badG2); }

const g3 = /(a)(b)?/d.exec("a");
if (g3 !== null && g3.indices !== undefined) { const badG3: [number, number] = g3.indices[2]; console.log(badG3); }

const g4 = /(?<x>a)(?<y>b)?/d.exec("a");
if (g4 !== null && g4.indices !== undefined && g4.indices.groups !== undefined) {
  const badG4: [number, number] = g4.indices.groups.y;
  console.log(badG4);
}

const g5 = new RegExp("(a)(b)?").exec("a");
if (g5 !== null) { const badG5: string = g5[2]; console.log(badG5); }

function dynStr(p: string): void {
  const m1 = new RegExp(p).exec("a");
  if (m1 !== null) {
    const badD1: string = m1[1];
    const badDynGrp: undefined = m1.groups as any;
    console.log(badD1, badDynGrp);
    for (const x of m1) { const badIter1: string = x; console.log(badIter1); }
  }
  const m2 = "a".match(p);
  if (m2 !== null) { const badD2: string = m2[1]; console.log(badD2); }
  const m3 = new RegExp(p, "d").exec("a");
  if (m3 !== null && m3.indices !== undefined) {
    const badD3: [number, number] = m3.indices[1];
    console.log(badD3);
    for (const s of m3.indices) { const badIter3: [number, number] = s; console.log(badIter3); }
  }
}
dynStr("(a)?");
dynStr("(?<k>a)");

const g6 = "a".match(/(a)(b)?/);
if (g6 !== null) { const badG6: string = g6[2]; console.log(badG6); }

const g7 = "a".match("(a)(b)?");
if (g7 !== null) { const badG7: string = g7[2]; console.log(badG7); }

for (const m of "a".matchAll(/(a)(b)?/g)) { const badAll: string = m[2]; console.log(badAll); }

// Global match has no index / input / groups / indices
const mg = "aa".match(/a/g);
if (mg !== null) {
  const badMgIdx: number = mg.index as any;
  const badMgExec: RegExpExecArray = mg as any;
  console.log(badMgIdx, badMgExec);
}

// Dynamic RegExp or flags may carry `g`, `d`, or `v`
function dynFlags(r: RegExp, f: string): void {
  const a = "aa".match(new RegExp(r));
  if (a !== null) { const badF1: number = a.index as any; console.log(badF1); }
  const b = new RegExp("a", f).exec("a");
  if (b !== null) { const badF2: undefined = b.indices as any; console.log(badF2); }
  const c = new RegExp("[(a)]", f).exec("a");
  if (c !== null) { const badF3: string = c[1]; console.log(badF3); }
}
dynFlags(/a/g, "d");
dynFlags(/a/g, "");

// Result arrays are freshly allocated and mutable
const mut1 = /a/.exec("a");
if (mut1 !== null) { (mut1 as any).push(new B()); const badMut1: string = mut1[1]; console.log(badMut1); }

const mut2 = /a/.exec("a");
if (mut2 !== null) { delete (mut2 as any).index; const badMut2: number = mut2.index; console.log(badMut2); }

const mut3 = /a/.exec("a");
if (mut3 !== null) { (mut3 as any).index = new B(); const badMut3: number = mut3.index; console.log(badMut3); }

const mut4 = /(?<x>a)/.exec("a");
if (mut4 !== null && mut4.groups !== undefined) {
  (mut4.groups as any).x = new B();
  const badMut4: string | undefined = mut4.groups.x;
  console.log(badMut4);
}

const mut5 = /a/.exec("a");
if (mut5 !== null) { mut5.pop(); const badMut5: string = mut5[0]; console.log(badMut5); }

// Plain arrays, plain objects, wrong element/property types, and null are not RegExpExecArray / RegExpMatchArray / RegExpIndicesArray
const badArr: RegExpExecArray = ["a"] as any;
const badObj: RegExpExecArray = { 0: "a", index: 0, input: "a" } as any;
const badIdxProp: RegExpExecArray = Object.assign(["a"], { index: "0", input: "a" }) as any;
const badMatchElem: RegExpMatchArray = [1] as any;
const badIdxElem: RegExpIndicesArray = ["a"] as any;
const badExecNull: RegExpExecArray = /a/.exec("b") as any;
const badMatchNull: RegExpMatchArray = "b".match(/a/) as any;
const badMatchGNull: RegExpMatchArray = "b".match(/a/g) as any;
console.log(badArr, badObj, badIdxProp, badMatchElem, badIdxElem, badExecNull, badMatchNull, badMatchGNull);

// Dynamic flags and v-flag patterns may or may not have indices / groups
function dynFlagsMore(f: string): void {
  const b = new RegExp("a", f).exec("a");
  if (b !== null) { const badNoIdx: RegExpIndicesArray = b.indices as any; console.log(badNoIdx); }
  const v = new RegExp("[[a]--[b]](c)?", "v").exec("a");
  if (v !== null) { const badV1: string = v[1]; const badVGrp: Record<string, string | undefined> = v.groups as any; console.log(badV1, badVGrp); }
}
dynFlagsMore("");
dynFlagsMore("d");

// Named groups have a null prototype; absent named groups are undefined
const gProto = /(?<__proto__>a)/.exec("a");
if (gProto !== null && gProto.groups !== undefined) {
  const badToStr: () => string = (gProto.groups as any).toString;
  console.log(badToStr);
}

// Own `.exec` on a RegExp object runs for exec, match, search, test, and replace
const reOwn = /a/;
(reOwn as any).exec = () => new B();
const badOwnExec: RegExpExecArray | null = reOwn.exec("a");
const badOwnMatch: RegExpMatchArray | null = "a".match(reOwn);
console.log(badOwnExec, badOwnMatch);

const reSearch = /a/;
(reSearch as any).exec = () => ({ index: new B() });
const badOwnSearch: number = "a".search(reSearch);
console.log(badOwnSearch);

const box = { v: new A() };
const reSide = /a/;
(reSide as any).exec = () => { box.v = new B() as any; return null; };
reSide.test("a");
const badSide: A = box.v;
console.log(badSide);

const box2 = { v: new A() };
const reRep = /a/;
(reRep as any).exec = () => { box2.v = new B() as any; return null; };
"a".replace(reRep, "x");
const badRep: A = box2.v;
console.log(badRep);

// RegExp(...) without `new` can return a fake object with its own Symbol.match / exec
const symMatch = (Symbol("m").constructor as any).match;
const fakeRe: any = { [symMatch]: () => new B(), constructor: RegExp };
const badNoNew: RegExpMatchArray | null = "a".match(RegExp(fakeRe));
console.log(badNoNew);

// Shadowed local RegExp class
{
  class RegExp { exec(_s: string): any { return new B(); } }
  const badShadow: RegExpExecArray | null = new RegExp().exec("a");
  console.log(badShadow);
}

// Deleting RegExp.prototype.exec makes optional call return undefined
delete (RegExp.prototype as any).exec;
const badOpt: RegExpExecArray | null = /a/.exec?.("a") as any;
console.log(badOpt);
// in part: 8:7, 8:12, 9:42, 11:7, 11:12, 12:20, 12:69, 14:7, 14:12, 15:20, 15:80, 17:7, 17:12, 18:20, 18:48, 19:35, 23:7, 23:12, 24:42, 27:9, 27:14, 29:27, 30:34, 32:21, 34:9, 35:44, 36:9, 36:14, 37:22, 38:37, 40:21, 46:7, 47:42, 49:7, 50:42, 52:12, 52:17, 52:68, 63:19, 64:9, 65:43, 66:13, 68:9, 68:13, 69:43, 75:14, 78:14, 81:14, 84:14, 91:14, 100:38, 107:13, 109:9, 109:13, 110:43, 110:101, 116:7, 116:16, 117:24, 118:35, 123:7, 125:44, 129:7, 135:7, 137:1, 142:7, 163:40
