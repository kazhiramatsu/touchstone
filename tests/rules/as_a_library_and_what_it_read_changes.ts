// open: 6:1, 6:1, 11:1, 11:1
// as a library
// The module keeps what it has read out of a text of JSON, and stores something there between a test of what it is handed back and the read: that is one object.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function name(x: any): string {
  if (typeof x?.name !== "string") return "";
  last.name = 5;
  return x.name;
}
export function first(xs: any): string[] {
  if (!Array.isArray(xs) || !xs.every((x) => typeof x === "string")) return [];
  last.unshift(5);
  return xs;
}
console.log(name(read('{ "name": "a" }')), first(read('["a"]')));
