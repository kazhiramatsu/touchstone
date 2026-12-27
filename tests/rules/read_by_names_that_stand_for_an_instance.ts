// open: 8:1, 8:21, 9:50, 10:41
// first: 8:1, 8:21, 9:50, 10:41
// Who deletes something of `this` deletes it of what the constructor above has returned.
class A { a = 1; }
const show = (x: unknown): void => { console.log(typeof x); };
const o: any = { toString: new A() }, p: any = { toString: new A() };
class Q { constructor() { return o; } }
class R extends Q { constructor() { super(); delete (this as any).toString; } }
for (const k of Object.keys(o)) { new R(); const v: A = o[k]; show(v); }
for (const k of Object.keys(p)) { const v: A = p[k]; show(v); }
