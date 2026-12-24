// open: 9:82, 10:92, 11:86, 12:77, 13:70, 14:72, 16:92, 17:53, 17:54, 18:60, 19:107, 20:101, 22:89, 23:100, 24:95, 25:87, 28:105, 30:100, 32:104
// What was tested, where a pattern assigns the variable. A pattern stands to the left of its value and runs after it, and
// each part is stored before the next is read.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), none: any = undefined, is = (x: any): boolean => x instanceof A;
const fresh = (): any => a;
// the variable is another from the pattern on that assigns it
let x1: any = fresh(); if (x1 instanceof A) { const y: A = x1; [x1] = [b]; const z: A = x1; void [y, z]; }
let x2: any = fresh(); if (x2 instanceof A) { const y: A = x2; ({ x2 } = { x2: b }); const z: A = x2; void [y, z]; }
let x3: any = fresh(); if (x3 instanceof A) { ({ k: [, x3] } = { k: [0, b] }); const z: A = x3; void z; }
let x4: any = fresh(); if (x4 instanceof A) { for ([x4] of [[b]]) { } const z: A = x4; void z; }
let x5: any = fresh(); if (x5 instanceof A) { [...[x5]] = [b]; const z: A = x5; void z; }
let x6: any = fresh(); if (x6 instanceof A) { [x6 = b] = [none]; const z: A = x6; void z; }
// the value stands behind the pattern in the text and is there before it
let x7: any = fresh(), y7: any; if (x7 instanceof A) { [y7 = x7] = [(x7 = b, none)]; const z: A = y7; void z; }
let x8: any = fresh(); if (x8 instanceof A) { const [y = x8]: A[] = [(x8 = b, none)]; void y; }
let x9: any = fresh(); if (x9 instanceof A) { const { k: { y = x9 } = (x9 = b, {}) }: { k?: { y?: A } } = {}; void y; }
let x10: any = fresh(); if (x10 instanceof A) { for (const [y = x10] of (x10 = b, [[]]) as A[][]) { const z: A = y; void z; } }
let x11: any = fresh(), y11: any; if (x11 instanceof A) { [[y11 = x11] = (x11 = b, [])] = []; const z: A = y11; void z; }
// one part sees what the part before it has stored, and not the other way round
let x12: any = fresh(), y12: any; if (x12 instanceof A) { [x12, y12 = x12] = [b]; const z: A = y12; void z; }
let x13: any = fresh(), y13: any; if (x13 instanceof A) { ({ x13, y13 = x13 } = { x13: b }); const z: A = y13; void z; }
let x14: any = fresh(), y14: any; if (x14 instanceof A) { [y14 = x14, x14] = [none, b]; const z: A = y14; void z; }
let x15: any = fresh(), y15: any; if (x15 instanceof A) { ({ y15 = x15 } = {}); const z: A = y15; void z; }
// a default value is a place like any other where a test holds, and one that tests assigns nothing
let x16: any = is(a) ? fresh() : b; { const { y = x16 instanceof A ? x16 : a }: { y?: A } = {}; void y; }
var [x17]: any[] = [fresh()]; if (x17 instanceof A) { var [y17 = x17]: any[] = [(x17 = b, none)]; const z: A = y17; void z; }
// what only looks like a pattern's value, and an assignment in a pattern, end nothing that stands before them
let x19: any = fresh(), y19: any; if (x19 instanceof A) { void ([(y19 = x19)] && (x19 = b)); const z: A = y19; void z; }
let x20: any = fresh(); if (x20 instanceof A) { const [u = x20, v = (x20 = b)]: any[] = []; const z: A = u; void [z, v]; }
let x18: any = fresh(); const set = (): void => { [x18] = [b]; }; if (x18 instanceof A) { set(); const z: A = x18; void z; }
