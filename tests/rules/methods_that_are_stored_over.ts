// open: 4:7, 7:7, 7:23, 7:35, 8:20, 8:32
interface I { m(): number; f: () => number }
class C { m(): number { return 1; } }
const o: I = { m() { return 1; }, f: () => 2 };
(o as any).m = 5; (o as any).f = 6;
const c = new C(); (c as any).m = () => "s";
const p: I = o; const n: number = c.m();
console.log(typeof p.m, typeof p.f, n);
export {};
