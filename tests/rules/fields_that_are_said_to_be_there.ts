// open: 2:11, 2:102, 3:11, 3:31, 3:73
class C { x!: number; constructor(b: boolean) { if (b) this.x = 1; } } const c = new C(false); const n: number = c.x; console.log(typeof n);
class E { a: number = this.b; b: number = 1; } const e = new E(); const m: number = e.a; console.log(typeof m);
