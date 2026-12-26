// open: 5:7, 6:14, 6:31, 6:38, 6:38, 7:43, 7:43, 8:11, 8:20, 10:51, 10:51, 11:11, 11:21, 13:37, 13:37, 14:11, 14:21
// What a constructor hands its `this` to keeps it where others find it: out of a rest parameter, above its own `super(...)`, and
// behind a spread that may be empty. The field is not there yet.
class N { n = 1; }
const kept: { it: { x: N } | undefined } = { it: undefined };
const seen = (): N => { const y: N = kept.it!.x; console.log(y === undefined); return y; };
class Rest { constructor(...all: any[]) { kept.it = all[1]; } }
class A { k: Rest; x: N; constructor() { this.k = new Rest(1, this); seen(); this.x = new N(); } }
class Plain { }
class Above extends Plain { constructor(a: any) { kept.it = a; super(); } }
class B { k: Above; x: N; constructor() { this.k = new Above(this); seen(); this.x = new N(); } }
const none: [] = [];
class First { constructor(a: any) { kept.it = a; } }
class C { k: First; x: N; constructor() { this.k = new First(...none, this); seen(); this.x = new N(); } }
[new A(), new B(), new C()];
