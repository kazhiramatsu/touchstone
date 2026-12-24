// open: 4:11, 5:29, 5:106, 5:120, 5:182, 7:28, 8:28, 9:30, 10:28, 10:30, 12:67, 13:29, 14:32, 15:30, 16:30, 17:29, 18:99, 19:74, 20:1, 20:59, 21:48, 22:66, 23:42, 24:64, 28:28, 29:107, 29:121
// What a program puts on `Object.prototype` everything has that has nothing of its own there, and so on: each name has its own way.
class A { a = 1; }
class B { b = 2; }
class D { m(): void { const x: A = (super.up as any); console.log(x); const n = ["wo", "rked"].join(""), y: A = (super[n as "m"] as any); console.log(y); } static s(): void { const x: A = (super.over as any); console.log(x); } }
const all: any = Object.prototype, o: any = {}, spelled: string = ["spel", "led"].join("");
all.asked = new B(); const r1: A = o.asked; console.log(r1);
all.texts = new B(); const r2: A = ("abc" as any).texts; console.log(r2);
all.spelled = new B(); const r3: A = o[spelled]; console.log(r3);
all.taken = new B(); const { taken }: { taken: A } = o; console.log(taken);
all.up = new B(); all.worked = new B(); new D().m(); all.over = new B(); D.s();
all.listed = new B(); for (const v of Object.values(all)) { const r4: A = v as any; console.log(r4); }
all.copied = new B(); const r5: A = ({ ...all }).copied; console.log(r5);
all.described = new B(); const r6: A = Object.getOwnPropertyDescriptor(all, "described")!.value; console.log(r6);
all.foreign = new B(); const r7: A = JSON.parse("{}").foreign; console.log(r7);
all.outside = new B(); const r8: A = new Function("return ({}).outside")(); console.log(r8);
all.itself = new B(); const r9: A = all.itself; console.log(r9);
Object.defineProperty(Object.prototype, "defined", { value: new B(), configurable: true }); const r10: A = o.defined; console.log(r10);
const two = Math.random() < 2 ? "two" : "one"; all[two] = new B(); const r11: A = o.two; console.log(r11);
Array.prototype["listing" as any] = new B() as any; const r12: A = ([1] as any).listing; console.log(r12);
(Map.prototype as any).mapped = new B(); const r13: A = (new Map() as any).mapped; console.log(r13);
(Error as any).stated = new B(); class E extends Error { } const r14: A = (E as any).stated; console.log(r14);
([].push as any).pushed = new B(); const r15: A = ([1].push as any).pushed; console.log(r15);
all.gone = new B(); delete all.gone; all.gone = new B(); const r16: A = o.gone; console.log(r16);
// (a method of the class is nearer)
class M { near(): A { return new A(); } } all.near = () => new B(); const r18: A = new M().near(); console.log(r18);
// (an object may be the text that is a name, and what `super` is asked for may be worked out)
all.keyed = new B(); const r19: A = ({} as any)[{ toString() { return "keyed"; } } as any]; console.log(r19);
class P { p = 1; } all.above = new B(); class Q extends P { m(): void { const n = ["abo", "ve"].join(""), z: A = (super[n as "p"] as any); console.log(z); } } new Q().m();
// in part: 14:40, 21:2
