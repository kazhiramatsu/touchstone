// open: 5:15, 5:32, 7:32, 15:17
// Sloppy-mode property stores must NOT be store-narrowed (frozen/non-writable writes silently fail in sloppy mode),
// AND an unsafe store must kill any prior narrowed state on that property.
class A { kind = "a"; v = 1; }
const useA = (x: A): number => x.v;
function badSloppyStore(): number {
  const o: any = Object.freeze({ k: undefined });
  o.k = new A();
  return useA(o.k);
}
function badSloppyKillsPrior(): number {
  const o: { k: A | undefined } = { k: new A() };
  if (o.k instanceof A) {
    o.k = undefined;
    return useA(o.k as unknown as A);
  }
  return 0;
}
try { badSloppyStore(); } catch { }
try { badSloppyKillsPrior(); } catch { }
