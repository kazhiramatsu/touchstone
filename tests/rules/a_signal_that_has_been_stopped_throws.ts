// open: 5:54, 5:66
// Whoever asks a signal that has been stopped is thrown the reason.
class Late { late = true; }
const c = new AbortController(); c.abort(new Late());
try { c.signal.throwIfAborted(); } catch (e) { const l: string = e as string; console.log(typeof l); }
