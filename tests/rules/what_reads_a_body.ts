// open: 5:70, 6:73, 7:115, 8:122, 9:89, 10:117, 11:106
// Whoever reads the body of a request or a response uses it, and that need not be a method of its own: what the body gives, something else that is made
// of it.
// in part: 6:49
const a = new Response("a"); if (!a.bodyUsed) { void a.text(); const x: false = a.bodyUsed; console.log(x); }
const b = new Response("b"); if (!b.bodyUsed) { b.body?.cancel(); const x: false = b.bodyUsed; console.log(x); }
const c = new Request("a://b/", { method: "POST", body: "c" }); if (c.bodyUsed === false) { new Request(c); const x: false = c.bodyUsed; console.log(x); }
const d = new Response("d"), it: any = (d.body as any)[Symbol.asyncIterator](); if (!d.bodyUsed) { void it.next(); const x: false = d.bodyUsed; console.log(x); }
const e = new Response("e"); if (!e.bodyUsed) { void new Response(e.body).text(); const x: false = e.bodyUsed; console.log(x); }
const f = new Request("data:,x", { method: "POST", body: "f" }); if (!f.bodyUsed) { fetch(f).catch(() => {}); const x: false = f.bodyUsed; console.log(x); }
const g = new Response("g"), read = Response.prototype.text; if (!g.bodyUsed) { void read.call(g); const x: false = g.bodyUsed; console.log(x); }
