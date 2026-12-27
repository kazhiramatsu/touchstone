// open: 6:136, 7:132
// What an object has not itself comes from its prototype, and changes with that: also where the two have been made one beside the
// other, and where the prototype is no instance of the class that the object is one of.
class A { t = "a"; }
const out: any[] = [];
function madeHere(): void { const v: any = {}, w: any = {}; Object.setPrototypeOf(v, w); if (v.k === undefined) { w.k = new A(); const q: undefined = v.k; out.push(q); } }
function thereBefore(s: any): void { const w: any = {}; Object.setPrototypeOf(s, w); if (s.k === undefined) { w.k = new A(); const q: undefined = s.k; out.push(q); } }
function itself(): void { const v: any = {}, w: any = {}; Object.setPrototypeOf(v, w); if (v.k === undefined) { const q: undefined = v.k; out.push(q); } }
madeHere(); thereBefore({}); itself();
