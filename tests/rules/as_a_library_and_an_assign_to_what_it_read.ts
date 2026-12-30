// open: 6:1, 6:1
// as a library
// The module puts all that another text says into what it has read, between a test of what it is handed back and the read: that is one object.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function name(x: any, more: string): string {
  if (typeof x?.name !== "string") return "";
  if (!Array.isArray(last)) Object.assign(last, JSON.parse(more));
  return x.name;
}
console.log(name(read('{ "name": "a" }'), '{ "name": 5 }'));
