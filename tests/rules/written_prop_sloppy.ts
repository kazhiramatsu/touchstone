// open: 8:9, 11:35, 14:9
// Sloppy-mode script (no import/export, outside a class): property writes on primitives or frozen objects
// silently fail without throwing, so `refineWritten` MUST NOT narrow `x.p = rhs` here.
class A { readonly tag = "A"; }
const prim: any = 42;
try {
  prim.p = new A();
  const x: A = prim.p;
  console.log(x);
} catch {}
const frozen: any = Object.freeze({ p: undefined });
try {
  frozen.p = new A();
  const y: A = frozen.p;
  console.log(y);
} catch {}
