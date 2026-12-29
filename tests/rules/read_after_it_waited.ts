// open: 4:103, 5:97, 6:99, 7:97, 8:110
// in part: 12:15
export {};
class One { xs: number[] | null = [1]; async get(): Promise<number> { if (this.xs) return (await 1) + this.xs.length; return 0; } }
class Two { xs: number[] | null = [1]; async get(): Promise<number> { if (this.xs) return await (await 1, this.xs).length; return 0; } }
class Three { xs: number[] | null = [1]; *get(): Generator<number> { if (this.xs) yield (yield 1, this.xs.length); } }
class Four { xs: number[] | null = [1]; *get(): Generator<number> { if (this.xs) for (;;) yield this.xs.length; } }
class Five { xs: number[] | null = [1]; async *get(): AsyncGenerator<number> { if (this.xs) { yield 1; yield this.xs.length; } } }
const a = new One(), b = new Two(), c = new Three(), d = new Four(), h = new Five();
for (const p of [a.get(), b.get()]) p.catch((e) => console.log(e instanceof TypeError));
const e = c.get(), f = d.get(), g = h.get();
g.next().then(() => { h.xs = null; return g.next(); }).catch((e) => console.log(e instanceof TypeError));
console.log(e.next().value, f.next().value);
a.xs = b.xs = c.xs = d.xs = null;
for (const i of [e, f]) try { i.next(); } catch (e) { console.log(e instanceof TypeError); }
