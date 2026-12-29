// open: 5:73, 5:85
// Whoever waits for what has been asked of the net is thrown the reason why that was stopped.
class Late { late = true; }
const c = new AbortController(); c.abort(new Late());
try { await fetch("data:,x", { signal: c.signal }); } catch (e) { const l: string = e as string; console.log(typeof l); }
