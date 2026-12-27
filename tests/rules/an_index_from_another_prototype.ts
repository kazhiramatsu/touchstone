// open: 4:1, 6:3, 7:3, 7:51, 7:69, 7:92, 7:113, 7:113, 9:1, 10:24, 11:25, 13:34, 14:30
// A method that gives an index counts up, but the one that runs may stand in another prototype, and goes down.
class A { n = 1; }
class W {
  xs = [new A(), new A(), new A()]; rounds = 0;
  next(i: number): number { return i + 1; }
  go(): number { let all = 0; for (let i = 0; i < this.xs.length && this.rounds++ < 9; i = this.next(i)) all += this.xs[i].n; return all; }
}
class V extends W {}
const other = new W(), v = new V(), tries = (f: () => number): number => { try { return f(); } catch { return -1; } };
const all = tries(() => v.go());
(other as any).next = (i: number): number => i - 2;
Object.setPrototypeOf(v, other); v.rounds = 0;
console.log(all, tries(() => v.go()));
