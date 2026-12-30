// `["made", "maker"]` matches both a class (`A`) and a constructor function (`mk`), as the search's `isMade` defines it.
// Only `A` has no rule here, yet the test drops `mk` too: asking `proof.passes` catches that nothing stays.
class A {}
function mk() {}
export function f(flag: boolean): number {
  const c: unknown = flag ? A : mk;
  Object.defineProperty(c, "prototype", { value: { x: 1 } });
  return 1;
}
