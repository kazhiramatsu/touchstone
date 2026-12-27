// open: 4:1, 5:1, 5:21
class N { constructor(readonly kind: number, public init: N | undefined) {} }
function make(a: N): N { const n = new N(1, a); a.init = undefined; return n; }
export function f(p: N): N { return p.init === undefined ? p : pair(make(p), p.init); }
function pair(a: N, b: N): N { return b; }
f(new N(1, undefined)); f(new N(1, new N(2, undefined)));
