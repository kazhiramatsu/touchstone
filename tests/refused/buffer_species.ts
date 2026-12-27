// no rule: 10:17, 15:17, 21:17
// ArrayBuffer.prototype.slice and SharedArrayBuffer.prototype.slice consult `this.constructor[Symbol.species]`;
// instances with an own `constructor` or relinked prototype are refused.
const ab1 = new ArrayBuffer(8);
Object.defineProperty(ab1, "constructor", {
  value: {
    [Symbol.species]: function (n: number) { const r: any = new ArrayBuffer(n); r.extra = "s"; return r; },
  },
});
const c1: any = ab1.slice(0);
void c1;

const sab1 = new SharedArrayBuffer(8);
(sab1 as any).constructor = { [Symbol.species]: SharedArrayBuffer };
const c2: any = sab1.slice(0);
void c2;

const ab2 = new ArrayBuffer(8);
const altProto = { constructor: { [Symbol.species]: ArrayBuffer } };
Object.setPrototypeOf(ab2, altProto);
const c3: any = ab2.slice(0);
void c3;
