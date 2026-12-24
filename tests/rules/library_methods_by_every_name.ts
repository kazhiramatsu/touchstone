// open: 9:60, 13:37
// Several methods of a class of the library's do the same and are written once: each is known by its own name, be it read from
// the prototype, called for something else or found by a name that is worked out.
class A { a = 1; }
class B { b = 2; }
const day: any = Date.prototype, hours: any = day.getHours, date = new Date(2026, 11, 22, 3);
console.log(typeof hours, hours.call(date), day.getMonth.call(date), typeof day[["get", "Date"].join("")]);
const seen: any[] = [hours, day.setMinutes, day.toString];
for (const f of seen) if (typeof f !== "function") { const x: A = new B() as any; console.log(x); }

const web: any = TextEncoder.prototype, coder = new TextEncoder();
console.log(web.encode.call(coder, "ab").length, Object.getPrototypeOf(coder) === web);
const held: any = { one: new B() }, x: A = held.one; console.log(x);
// in part: 6:18, 11:18
