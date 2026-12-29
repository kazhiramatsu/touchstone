// open: 5:7, 5:14, 6:1, 6:15, 6:78, 7:1, 7:14, 7:77, 7:77, 8:40, 8:45, 9:18, 9:80, 9:80, 9:105
// What has the type of a Map and is none may run anything by the same name, so nothing is known after it.
const lists: { a?: string | undefined } = { a: "a" };
const its = { get(k: string): string { lists.a = undefined; return k; }, set(k: string, v: string): void { lists.a = undefined; void k; void v; } };
const none = its as any as Map<string, string>;
function read(m: Map<string, string>): string { if (lists.a !== undefined) { m.get("a"); return lists.a; } return ""; }
function put(m: Map<string, string>): string { if (lists.a !== undefined) { m.set("a", "b"); return lists.a; } return ""; }
const u = new URL("https://a.b/?x=1"), of = u.searchParams as any as Map<string, string>;
function address(m: Map<string, string>): boolean { if (u.search === "?x=1") { m.set("x", "2"); return (u.search as "?x=1") === "?x=1"; } return false; }
read(none); lists.a = "a"; put(none); console.log(address(of), read(new Map()), put(new Map()));
void fetch("data:,x").then((r) => { console.log(r.headers.get("a")); });
export {};
