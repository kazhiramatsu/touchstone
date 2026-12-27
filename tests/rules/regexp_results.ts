// open:
// in part: 5:36, 12:39, 13:40, 14:40, 15:38, 18:7, 18:38, 20:25, 20:59, 20:84, 21:23, 21:49, 21:78, 21:108, 25:7, 25:40, 26:24, 27:50, 32:39, 39:7, 39:41, 40:25, 41:9, 41:16, 42:35, 42:83, 42:130, 43:72, 48:9, 48:37, 50:23, 50:46, 71:7, 72:46, 72:85, 78:12, 78:17, 78:65, 78:96, 88:37, 89:37, 90:37, 92:49
// Inline regular expressions and `new RegExp(...)` return null or a fresh array of strings (with undefined for capturing groups),
// carrying `index`, `input`, `groups`, and (with `d`) `indices`. `match`, `matchAll`, `search`, and `split` follow the same rules.
const m0: RegExpExecArray | null = /abc/.exec("abc");
if (m0 !== null) {
  const s0: string = m0[0], idx: number = m0.index, inp: string = m0.input, g: undefined = m0.groups, d: undefined = m0.indices;
  for (const x of m0) { const y: string = x; console.log(y); }
  console.log(s0, idx, inp, g, d);
}

const mNew0: RegExpExecArray | null = new RegExp("abc").exec("abc");
const mEmpty: RegExpExecArray | null = new RegExp().exec("");
const mClass: RegExpExecArray | null = /[(]/.exec("(");
const mMod: RegExpExecArray | null = /(?i:abc)/.exec("ABC");
console.log(mNew0 !== null && mNew0[0], mEmpty !== null && mEmpty[0], mClass !== null && mClass[0], mMod !== null && mMod[0]);

const mGrp: RegExpExecArray | null = /VmRSS:\s+(\d+)/.exec("VmRSS: 42");
if (mGrp !== null) {
  const whole: string = mGrp[0], g1: string | undefined = mGrp[1], g2: undefined = mGrp[2];
  const idx: number = mGrp.index, inp: string = mGrp.input, grp: undefined = mGrp.groups, ind: undefined = mGrp.indices;
  console.log(whole, g1, g2, idx, inp, grp, ind);
}

const mNamed: RegExpExecArray | null = /(?<k>a)(?<v>b)?/.exec("a");
if (mNamed !== null && mNamed.groups !== undefined) {
  const gs: Record<string, string | undefined> = mNamed.groups;
  const k: string | undefined = gs.k, v: string | undefined = gs.v;
  console.log(k, v);
}

const mIdx0: RegExpExecArray | null = /a/d.exec("a");
if (mIdx0 !== null && mIdx0.indices !== undefined) {
  const inds: RegExpIndicesArray = mIdx0.indices;
  const span0: [number, number] = inds[0]!, start: number = span0[0], end: number = span0[1], ig: undefined = inds.groups;
  console.log(start, end, ig);
}

const mIdxGrp: RegExpExecArray | null = /(?<k>a)(?<v>b)?/d.exec("a");
if (mIdxGrp !== null && mIdxGrp.indices !== undefined) {
  const inds = mIdxGrp.indices;
  const span0: [number, number] = inds[0]!, span1: [number, number] | undefined = inds[1], span2: [number, number] | undefined = inds[2];
  const ig: Record<string, [number, number] | undefined> | undefined = inds.groups;
  console.log(span0[0], span1 !== undefined && span1[0], span2, ig !== undefined && ig.k, ig !== undefined && ig.v);
}

function dynExec(pat: string, text: string): number {
  const m: RegExpExecArray | null = new RegExp(pat).exec(text);
  if (m === null) return -1;
  const idx: number = m.index, inp: string = m.input;
  return idx + inp.length;
}
console.log(dynExec("VmRSS:\\s+(\\d+)", "VmRSS: 42"));

// match: global returns string[] | null without index/input; non-global returns exec array | null
const mg: RegExpMatchArray | null = "aa".match(/a/g);
if (mg !== null) {
  const first: string = mg[0], idx: undefined = mg.index as undefined, inp: undefined = mg.input as undefined;
  for (const x of mg) { const y: string = x; console.log(y); }
  console.log(first, idx, inp);
}
const mgOpt: RegExpMatchArray | null = "aa".match(/(a)(b)?/g);
if (mgOpt !== null) for (const x of mgOpt) { const y: string = x; console.log(y); }

const mng: RegExpMatchArray | null = "a".match(/a/);
if (mng !== null && mng.index !== undefined && mng.input !== undefined) { const idx: number = mng.index, inp: string = mng.input; console.log(idx, inp); }
const mStr: RegExpMatchArray | null = "a".match("a");
const mNoArg: RegExpMatchArray | null = "a".match();
const mNewG: RegExpMatchArray | null = "aa".match(new RegExp("a", "g"));
const mFromRe: RegExpMatchArray | null = "aa".match(new RegExp(/a/g));
const mGrpMatch: RegExpMatchArray | null = "a".match(/(a)(b)?/);
if (mGrpMatch !== null) { const s0: string = mGrpMatch[0], s1: string | undefined = mGrpMatch[1]; console.log(s0, s1); }
console.log(mStr !== null && mStr[0], mNoArg !== null && mNoArg[0], mNewG !== null && mNewG[0], mFromRe !== null && mFromRe.index);

// matchAll: RegExpStringIterator yielding fresh exec arrays
const it: RegExpStringIterator<RegExpExecArray> = "aa".matchAll(/a/g);
for (const m of it) { const whole: string = m[0], idx: number = m.index, inp: string = m.input; console.log(whole, idx, inp); }
for (const m of "ab".matchAll(/(a)(b)?/g)) { const s0: string = m[0], s1: string | undefined = m[1]; console.log(s0, s1); }
for (const m of ("aa" as any).matchAll("a")) { const r: RegExpExecArray = m; console.log(r[0]); }
for (const m of ("a" as any).matchAll()) { const r: RegExpExecArray = m; console.log(r[0]); }

// search and split
const pos1: number = "abc".search(/b/), pos2: number = "abc".search(new RegExp("b")), pos3: number = "abc".search("b");
const parts1: string[] = "a b".split(new RegExp("\\s+")), parts2: string[] = "a(b".split(/[(]/), parts3: string[] = "aAb".split(/(?i:a)/);
console.log(pos1, pos2, pos3, parts1.length, parts2.length, parts3.length);

// Equivalent syntax forms
const eq1: RegExpExecArray | null = (/a/).exec("a");
const eq2: RegExpExecArray | null = /a/["exec"]("a");
const eq3: RegExpExecArray | null = new RegExp("a")["exec"]("a");
const eq4: RegExpMatchArray | null = "aa"["match"](/a/g);
const eq5: RegExpExecArray | null | undefined = (/a/)?.exec("a");
for (const m of "aa"["matchAll"](/a/g)) { const y: string = m[0]; console.log(y); }
console.log(eq1 !== null && eq1[0], eq2 !== null && eq2[0], eq3 !== null && eq3[0], eq4 !== null && eq4[0], eq5 !== null && eq5 !== undefined && eq5[0]);
