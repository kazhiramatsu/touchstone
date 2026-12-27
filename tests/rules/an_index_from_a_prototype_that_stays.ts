// open: 
// The same without another prototype: the method that is written is the one that runs, and an index that it gives has not gone below nothing.
class A { n = 1; }
class W {
  xs = [new A(), new A(), new A()]; rounds = 0;
  next(i: number): number { return i + 1; }
  go(): number { let all = 0; for (let i = 0; i < this.xs.length && this.rounds++ < 9; i = this.next(i)) all += this.xs[i].n; return all; }
}
class V extends W {}
console.log(new V().go(), new W().go());
