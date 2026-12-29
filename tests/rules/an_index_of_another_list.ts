// open: 19:15, 23:34, 28:13, 31:34
// An index that has been one of a list's is a whole number from 0 on, whatever has become of that list: below the length of another it is one of that one's.
const names = ["a", "b"], kinds = ["x", "y", "z"];
const kindOf = (n: string): string => {
  const at = names.indexOf(n);
  if (at === -1) return "";
  names.pop();
  if (at < kinds.length) { const k: string = kinds[at]!; return k; }
  return "none";
};
const replaced = (all: string[], by: string, n: string): string[] => {
  const at = all.findIndex((x) => x === n);
  if (at === -1) { all.push(by); return all; }
  all.sort();
  if (at < all.length) all[at] = by;
  return all;
};
for (const one of replaced(["p", "q"], "r", "q")) one.toUpperCase();
const moved = (n: string): string => {
  let at = names.indexOf(n);
  if (at === -1) return "";
  at -= 0.5;
  if (at < kinds.length) { const k: string = kinds[at]!; return k; }
  return "none";
};
const others = ["a", "b"];
(others as any).indexOf = () => 0.5;
const odd = (n: string): string => {
  const at = others.indexOf(n);
  if (at === -1) return "";
  if (at < kinds.length) { const k: string = kinds[at]!; return k; }
  return "none";
};
console.log(kindOf("a"), moved("a"), odd("a"));
