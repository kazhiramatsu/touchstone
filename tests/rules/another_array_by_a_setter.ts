// open: 7:14, 9:100, 11:68
// Behind `h.xs.length > 0` the first element is there, unless something gives `h` another array: a setter with another name may.
class A { a = 1; }
class H { xs: A[] = [new A()]; set all(v: A[]) { this.xs = v; } set other(v: number) { this.n = v; } n = 0; }
const none: A[] = [];
// (what is asked for its field has to be there)
const see = (x: A): void => { console.log(x === undefined ? 0 : x.a); };
const kept = (x: A): void => { console.log(x.a); };
function here(h: H): void { if (h.xs.length > 0) { h.other = 1; kept(h.xs[0]); h.all = none; const x: A = h.xs[0]; see(x); } }
function set(h: H): void { h.all = none; }
function called(h: H): void { if (h.xs.length > 0) { set(h); const x: A = h.xs[0]; see(x); } }
here(new H());
called(new H());
export {};
