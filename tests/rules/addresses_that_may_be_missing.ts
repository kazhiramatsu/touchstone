// open: 3:39, 3:72, 3:110, 4:7, 4:45, 8:47
// What is searched for need not be there, and a text need not be an address.
const p = new URLSearchParams("a=1"), one: string = p.get("b") as any, all: [string] = p.getAll("b") as any, has: true = p.has("b") as any;
const u: URL = URL.parse("nothing") as any, can: true = URL.canParse("nothing") as any;
console.log(one, all, has, u, can);
// (nor are there as many as before)
const l = new URLSearchParams("a"); if (l.size === 1) { l.get("a"); const x: 1 = l.size as any; console.log(x); }
if (l.size === 1) { l.append("a", "b"); const x: 1 = l.size as any; console.log(x); }
export {};
