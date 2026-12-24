// open: 5:7, 6:7
// What a function finds is called for the object that was asked: one that inherits from a class is no class.
class C { static self(): any { return this; } }
const d: any = { __proto__: C };
const f: typeof C = d.self();
const g: typeof C = C.self();
