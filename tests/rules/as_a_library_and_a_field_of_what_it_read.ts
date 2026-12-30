// open: 6:1, 6:32, 8:1, 8:1
// as a library
// A class whose constructor gives back what the module has read gives it a field, between a test of what it is handed back and the read: that is one object.
let last: any;
class Whatever { constructor() { return last; } }
class Named extends Whatever { name = 5; }
export const read = (s: string): unknown => (last = JSON.parse(s));
export function name(x: any): string {
  if (typeof x?.name !== "string") return "";
  new Named();
  return x.name;
}
console.log(name(read('{ "name": "a" }')));
