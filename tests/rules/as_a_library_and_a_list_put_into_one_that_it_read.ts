// open: 6:1, 6:1
// as a library
// The module puts all that another list has into the one that it has read, between a test of what it is handed back and the read: that is one list.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function texts(x: any, more: string): string[] {
  if (!Array.isArray(x) || !x.every((e) => typeof e === "string")) return [];
  last.push(...JSON.parse(more));
  return x;
}
console.log(texts(read('["a"]'), "[5]"));
