// open: 6:22, 7:44, 8:65, 9:38, 10:63, 11:48, 12:62, 13:54, 15:7, 16:40, 16:40, 16:86
// in part: 15:13, 15:45
// What is stored in a part of an address becomes a text, and that another: `port = "12ab"` gives "12". And with one part go others: where it comes from,
// the list of what is searched for.
const u = new URL("http://a.b:81/?a=1"), s = u.searchParams, log = (...xs: unknown[]): void => { console.log(...xs); };
u.port = "12ab"; log(u.port as "12ab");
u.search = "a"; if (u.search === "?a") log(u.search as never);
const k = Math.random() < 2 ? "hash" : "port"; u[k] = "7x"; log(u[k] as "7x");
const o = { u }; o.u.hash = "q"; log(o.u.hash as "q");
const kept = (v: URL): string => { v.protocol = "ftp"; return v.protocol as "ftp"; }; log(kept(u));
if (s.size === 1) { u.search = "?a=1&b=2"; log(s.size as 1); }
if (u.searchParams.size === 2) { u.href = "http://a.b/"; log(u.searchParams.size as 2); }
if (u.origin === "http://a.b") { u.host = "c.d"; log(u.origin as "http://a.b"); }
// (what stores there is a function too, which gives nothing back)
const put = Object.getOwnPropertyDescriptor(URL.prototype, "search")!.set!;
if (s.size === 0) { const r: unknown = put.call(u, "?c=1"); if (r === undefined) log(s.size as 0); }
// (what another part has to do with nothing stays, and so does what is no address)
u.search = "?a=1&b=2"; if (s.size === 2) { u.hash = "a"; log(s.size as 2); }
const plain = { port: "80", search: "" }; plain.port = "12ab"; log(plain.port as "12ab");
class Of { search = ""; ask(): "a" { this.search = "a"; return this.search as "a"; } } log(new Of().ask());
export {};
