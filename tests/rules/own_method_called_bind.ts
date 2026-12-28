// A class that has a method called `bind` makes no functions with it, and `new` is what it was: what `make` writes to is only what it has made itself.
class Binder { last: Named | undefined; bind(n: Named): Named { this.last = n; return n; } }
class Named { next: Named | undefined; constructor(readonly at: number) { this.next = undefined; } }
function make(at: number): Named { const it = new Named(at); it.next = at > 1 ? new Named(at) : undefined; return it; }
function run(it: Named): void { if (it.next !== undefined) { const other = make(2), still: Named = it.next; void other; void still; } }
const first = make(1); first.next = make(2); run(new Binder().bind(first));
