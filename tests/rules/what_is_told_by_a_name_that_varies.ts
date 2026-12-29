// open: 6:1, 7:1, 8:1, 8:121, 9:1, 10:1, 10:119, 11:1, 11:126, 16:1
// in part: 10:67, 10:71, 10:119, 11:74, 11:78, 11:126
// A variable may name what a method changes though it stores nothing there: the size of a collection, an address, and whether an answer or a
// request has been read.
const s = new Set<string>(), u = new URL("https://a.example/?q=1&b=2"), v = new URL("https://a.example/?q=1&b=2");
function size(k: "size"): 0 | 1 { if (s[k] === 0) { s.add("a"); return s[k]; } return 1; }
function address(k: "href" | "search"): "https://a.example/?q=1&b=2" | 1 { if (u[k] === "https://a.example/?q=1&b=2") { u.searchParams.sort(); return u[k]; } return 1; }
function long(k: "href" | "search", i: 26 | 27): "1" | undefined { if (v[k][i] === "2") { v.searchParams.sort(); return v[k][i] as "1"; } return undefined; }
function last(i: number): string { if (i < v.href.length) { v.searchParams.delete("b"); return v.href[i]!; } return ""; }
function answer(r: Response, k: "bodyUsed" | "ok"): false { const b = r.body!.getReader(); if (r[k] === false) { void b.read(); return r[k]; } return false; }
function request(r: Request, k: "bodyUsed" | "keepalive"): false { const b = r.body!.getReader(); if (r[k] === false) { void b.read(); return r[k]; } return false; }
size("size"); s.clear(); address("href"); long("href", 26); long("href", 27); last(26); answer(new Response("a"), "bodyUsed"); request(new Request("https://a.example/", { method: "POST", body: "a" }), "bodyUsed");
// (many of them at once)
const [a, b, c, d] = [new Set<string>(), new Set<string>(), new Set<string>(), new Set<string>()], [e, f, g, h, i] = [new Set<string>(), new Set<string>(), new Set<string>(), new Set<string>(), new Set<string>()];
function all(): void { a.add("a"); b.add("a"); c.add("a"); d.add("a"); e.add("a"); f.add("a"); g.add("a"); h.add("a"); i.add("a"); s.add("a"); }
function after(k: "size"): 0 | 1 { if (s[k] === 0) { all(); return s[k]; } return 1; }
s.clear(); after("size");
export {};
