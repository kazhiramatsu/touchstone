// open: 9:35, 9:50, 10:59, 14:7, 14:40, 15:7, 17:66, 17:78, 17:79, 17:94, 17:104, 21:135, 22:188, 23:120, 24:119
// A signal says why it was stopped: that may be anything that the program has given for a reason, or an error of Node's, and whoever waits is thrown it.
// Who listens to it is called where it is stopped, and is given an event of the library's.
// in part: 10:45, 10:74, 10:109
class Why { why = "tired"; }
class Late { late = true; }
class Place { p: unknown = 1; }
const c = new AbortController(), s: AbortSignal = c.signal, never = new AbortController().signal;
const first: boolean = s.aborted, before: null = s.onabort as null; console.log(first, before, c.signal === s);
let heard = 0; s.addEventListener("abort", (e) => { const kind: string = e.type; heard++; console.log(kind, e.target === s); }, { once: true });
s.onabort = function (this: AbortSignal) { const on: boolean = this.aborted; console.log(on); };
const mine: unknown = s.onabort; console.log(typeof mine);
c.abort(new Why());
const why: Why = s.reason; console.log(why.why, heard);
const wrong: Late = s.reason; console.log(typeof wrong);
try { s.throwIfAborted(); } catch (e) { if (e instanceof Why) { const w: string = e.why; console.log(w); } }
try { await fetch("data:,x", { signal: s }); } catch (e) { const w: string = (e as Why).why, l: Late = e as Late; console.log(w, typeof l); }
const both: AbortSignal = AbortSignal.any([s, never]), done: AbortSignal = AbortSignal.abort(new Late()), late: AbortSignal = AbortSignal.timeout(1e6);
console.log(both.aborted, typeof done.reason, late.aborted, both.reason === s.reason);
// what a test has found of a signal ends where it is stopped, and so does what has been found of what its listeners change
const c1 = new AbortController(), s1 = c1.signal; if (!s1.aborted) { const no: false = s1.aborted; console.log(no); c1.abort(); const x: false = s1.aborted; console.log(x); }
const h = new Place(), c2 = new AbortController(); c2.signal.addEventListener("abort", { handleEvent() { h.p = "a"; } }); if (h.p === 1) { AbortController.prototype.abort.call(c2); const x: 1 = h.p; console.log(x); }
const c3 = new AbortController(), s3 = c3.signal; if (s3.reason === undefined) { [1].forEach(() => c3.abort(3)); const x: undefined = s3.reason; console.log(x); }
const s4 = AbortSignal.timeout(1); if (!s4.aborted) { await new Promise<void>((go) => { setTimeout(go, 30); }); const x: false = s4.aborted; console.log(x); }
