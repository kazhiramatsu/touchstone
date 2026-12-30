// open: 6:1, 6:1
// as a library
// The module takes the last one out of the list that it has read, between a test of what it is handed back and the read: that is one list.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function first(x: any): string {
  if (typeof x?.[0] !== "string") return "";
  last.pop();
  return x[0];
}
console.log(first(read('["a"]')));
