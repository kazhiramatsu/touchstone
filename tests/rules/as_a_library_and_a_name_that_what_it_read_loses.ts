// open: 6:1, 6:1
// as a library
// The module takes a name away from what it has read, between a test of what it is handed back and the read: that is one object.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function name(x: any): string {
  if (typeof x?.name !== "string") return "";
  delete last.name;
  return x.name;
}
console.log(name(read('{ "name": "a" }')));
