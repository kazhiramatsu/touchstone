// open: 7:11, 7:64, 8:21, 8:58, 8:65
// A function that a constructor makes of its `this` runs later: by then a class below may have declared the field anew, and that
// takes away what the class above has stored.
class N { n = 1; }
let last: () => N = () => new N();
function keep(f: () => N): void { last = f; }
class A { x: N = new N(); f: () => N; constructor() { this.f = () => this.x; keep(this.f); } }
class B extends A { x: N; constructor() { super(); const y: N = last(); console.log(y === undefined); this.x = new N(); } }
new B();
