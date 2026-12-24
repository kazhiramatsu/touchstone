// open: 8:27, 9:7, 11:23, 12:23, 13:45, 14:43, 15:43, 16:48, 17:49, 18:73, 19:46, 20:30, 21:47, 24:31, 25:106, 26:58, 26:124, 26:132, 26:139
// An array has its elements under their indices. What moves them, or puts one where the index is not known, may put it
// anywhere, and then every index may have it.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), one: any = Number("1");
const pair: any = [a, b], zero: A | undefined = pair[0], named: A | undefined = pair["0"], last: B | undefined = pair[1], none: A | undefined = pair[2];
const same: any = [a, b], other: A | undefined = same[1];
const some: A | undefined = pair[one - 1];                    // (nobody knows which)
const hole: any = [, b], gone: A | undefined = hole[0], kept: any = [a]; kept[1] = b; const k0: A | undefined = kept[0];
const k1: any = kept, at: A | undefined = k1[1];
const all: any = [a], a0: A | undefined = all[0]; all.push(b);
const m1: any = [a, b]; m1.reverse(); const m10: A | undefined = m1[0];
const m2: any = [b, a]; m2.shift(); const m20: B | undefined = m2[0];
const m3: any = [a]; m3.unshift(b); const m31: B | undefined = m3[1];
const m4: any = [a, b]; m4.splice(0, 1); const m40: A | undefined = m4[0];
const m5: any = [a, b]; m5.sort(() => 1); const m50: A | undefined = m5[0];
const m6: any = [a]; m6[one + 0] = b; const m60: B | undefined = m6[1], m61: A | undefined = m6[0];
const m7: any = [a, a]; m7.fill(b, 1); const m70: A | undefined = m7[0];
const m8: any = [...[a], b], m80: A | undefined = m8[0];
const far: any = [a, 2, 3, 4, 5, 6, 7, 8, b], f0: A | undefined = far[0];          // (only the first eight are told apart)
// a length takes none away that is asked for, and what stands under a name of no element is none
const cut: any = [a, b]; cut.length = 1; const c0: A | undefined = cut[0]; const odd: any = [a]; void odd.foo; void odd[one + 5];
for (const x of pair) { const y: A = x; void y; }
const inner: any = [[a, b], [b, a]], i00: A | undefined = inner[0][0], i10: A | undefined = inner[1][1], i01: A | undefined = inner[0][1]; void i10;
console.log("", zero?.a, named?.a, last?.b, none, other, some?.a, gone, k0?.a, at, m10, m20, m31, m40, m50, m60, m61, m70, m80?.a, a0?.a, f0?.a, c0?.a, i00?.a, i01);
