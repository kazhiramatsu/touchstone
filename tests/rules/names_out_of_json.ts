// open: 7:29, 7:56, 7:70
// A text of JSON may have in it the names that no other text spells which is made as the program runs.
class A { a = 1; }
class Of { of = 1; }
class Hidden { h = 3; }
const text = `{"${["proto", "type"].join("")}":1,"${["construc", "tor"].join("")}":2}`, of: any = new Of(), hidden: any = Hidden, seen: string[] = [];
for (const k of Object.keys(JSON.parse(text))) { const x: A = of[k], y: A = hidden[k]; seen.push(typeof x, typeof y); }
console.log(seen.join(" "));
