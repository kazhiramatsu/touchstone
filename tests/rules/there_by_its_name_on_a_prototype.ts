// open: 4:11, 6:23, 7:36
// What a class has under a name that is made as it runs its instances find there, and its prototype has it itself.
const key = ["a"].join("");
class C { get [key](): string { return "s"; } }
const c: any = new C(), p: any = C.prototype;
if (key in c) { const n: number = c[key]; console.log(n); }
if (Object.hasOwn(p, key)) { const n: number = p[key]; console.log(n); }
