// open: 9:10
// as a library
// What `declare` says is there does something when it is called, though nobody sees here what: between the test and what is read then too.
declare function clear(x: { n?: number }): void;
const box: { n?: number } = { n: 1 };
export function read(): string {
  if (box.n === undefined) return "";
  clear(box);
  return box.n.toFixed();
}
