// open: 5:81, 5:100, 5:154, 5:180, 6:83, 6:102, 6:156, 6:182, 7:36, 8:19
// A getter gives another thing each time: what has been listed of the one is not in the other.
class A { constructor(readonly n: number) { } }
type All = Record<string, A>;
class Gives { n = 0; get all(): All { return this.n++ ? {} : { a: new A(7) }; } go(): number { let n = 0; for (const k of Object.keys(this.all)) { const a: A = this.all[k]!; n += a.n; } return n; } }
class May { get all(): All { return Math.random() < 0.5 ? {} : { a: new A(8) }; } go(): number { let n = 0; for (const k of Object.keys(this.all)) { const a: A = this.all[k]!; n += a.n; } return n; } }
for (let i = 0; i < 20; i++) try { new May().go(); } catch { if (i > 50) console.log("throws"); }
try { console.log(new Gives().go()); } catch { console.log("throws"); }
export {};
