class N { constructor(readonly kind: number, public init: N | undefined) {} }
function make(a: N): N { const n = new N(1, a); n.init = undefined; return n; }
export function f(p: N): N { return p.init === undefined ? p : pair(make(p), p.init); }
function pair(a: N, b: N): N { return b; }
const keep = make(new N(1, undefined));
f(keep); f(new N(1, new N(2, undefined)));
