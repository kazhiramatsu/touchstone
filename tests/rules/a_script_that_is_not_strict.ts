// open: 5:53, 7:67, 9:12, 9:17, 9:61, 9:66, 9:91
"use nothing";
// Where nothing asks for strictness, a store into something frozen is passed over: what was there is there still.
class A { n = 1; }
function loose(o: any): void { o.k = new A(); const x: A = o.k; console.log(x); }
function strict(o: any): void { "use strict"; o.k = new A(); const x: A = o.k; console.log(x); }
function neither(o: any): void { "use what"; o.k = new A(); const x: A = o.k; console.log(x); }
class C { static put(o: any): void { o.k = new A(); const x: A = o.k; console.log(x); } }
for (const f of [loose, strict, neither, C.put]) for (const o of [{ k: 1 }, Object.freeze({ k: 2 })]) try { f(o); } catch (e) { console.log(e instanceof TypeError); }
