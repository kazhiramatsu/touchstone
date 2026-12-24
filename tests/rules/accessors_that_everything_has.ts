// open: 4:12, 6:12, 16:12, 18:62, 19:7, 20:69, 20:82, 22:50, 22:63, 23:7, 24:83, 26:71, 29:50, 30:58, 33:12, 35:9, 35:78, 36:12, 38:7, 38:9, 40:61
// An accessor or a method there is called for whatever has it, and with what is stored.
class A { a = 1; }
class V1 { v = 1; }
class V2 { v = 2; }
class V3 { v = 3; }
class V4 { v = 4; }
class V5 { v = 5; }
class V6 { v = 6; }
class V7 { v = 7; }
class V8 { v = 8; }
class T1 { t = 1; }
class T2 { t = 2; }
class T3 { t = 3; }
class T4 { t = 4; }
class T5 { t = 5; }
const all: any = Object.prototype, worked: string = ["wor", "ked"].join("");
Object.defineProperty(all, "gives", { get(this: any) { const x: A = this; console.log(x); return new V1(); }, configurable: true });
const r1: A = (new T1() as any).gives; console.log(r1);
Object.defineProperty(all, "gets", { set(this: any, v: any) { const x: A = this, y: A = v; console.log(x, y); }, configurable: true });
(new T2() as any).gets = new V2();
all.calls = function (this: any, v: any) { const x: A = this, y: A = v; console.log(x, y); return new V3(); };
const r2: A = (new T3() as any).calls(new V4()); console.log(r2);
Object.defineProperty(all, "makes", { get(this: any) { return (v: any) => { const y: A = v; console.log(y); }; }, configurable: true });
(new T4() as any).makes(new V5());
Object.defineProperty(all, "worked", { set(this: any, v: any) { const y: A = v; console.log(y); }, configurable: true });
(new T5() as any)[worked] = new V6();
class D { m(): void { (super.above as any)(new V7()); (super.sets as any) = new V8(); } }
all.above = function (this: any, v: any) { const y: A = v; console.log(y); };
Object.defineProperty(all, "sets", { set(v: any) { const y: A = v; console.log(y); }, configurable: true });
new D().m();
// (what is shown of the accessor itself)
class V9 { v = 9; }
Object.defineProperty(all, "shown", { get() { return new V9(); }, configurable: true, enumerable: true });
const { get } = Object.getOwnPropertyDescriptor(Object.prototype, "shown")!, r3: A = get!(); console.log(r3);
class C1 { v = 10; }
const list: any[] = []; Object.defineProperty(all, "spread", { get() { return new C1(); }, configurable: true, enumerable: true });
const { spread: r4 }: { spread: A } = { ...all }; console.log(r4);
class T6 { t = 6; }
Object.defineProperty(all, "bits", { get(this: any) { const x: A = this; console.log(x); return 1; }, configurable: true });
try { (new T6() as any).bits |= 2; } catch { }
// in part: 35:7
