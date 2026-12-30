// open: 6:1, 6:1
// as a library
// The module gives what it has read another prototype, between a test of what it is handed back and the read: that is one object.
let last: any;
export const read = (s: string): unknown => (last = JSON.parse(s));
export function name(x: any): string | undefined {
  if (typeof x !== "object" || x === null || (x.name !== undefined && typeof x.name !== "string")) return "";
  if (!Array.isArray(last)) Object.setPrototypeOf(last, { name: 5 });
  return x.name;
}
console.log(name(read("{ }")));
