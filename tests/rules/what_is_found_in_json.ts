// What a function has found in what `JSON.parse` gives is so: the values are apart by what the program looks for in them.
interface User { id: number; name: string; nick?: string }
interface Lives { id: number; address: { city: string } }
const isUser = (x: any): x is User => typeof x === "object" && x !== null && typeof x.id === "number" && typeof x.name === "string" && (x.nick === undefined || typeof x.nick === "string");
function isAddress(x: any): x is { city: string } { return typeof x === "object" && x !== null && typeof x.city === "string"; }
function isLives(x: unknown): x is Lives { return typeof x === "object" && x !== null && "id" in x && typeof x.id === "number" && "address" in x && isAddress(x.address); }
function isDeep(x: any): x is { z: { q: { r: number } } } { return !!x && typeof x.z === "object" && x.z !== null && typeof x.z.q === "object" && x.z.q !== null && typeof x.z.q.r === "number"; }
function mustBeUser(x: unknown): asserts x is User {
  if (typeof x !== "object" || x === null) throw new TypeError("no object");
  const o = x as Record<string, unknown>;
  if (typeof o.id !== "number") throw new TypeError("no id");
  if (typeof o["name"] !== "string") throw new TypeError("no name");
  if ("nick" in o && typeof o.nick !== "string") throw new TypeError("no nick");
}
const read = (s: string): unknown => JSON.parse(s);
const texts = ['{"id":1,"name":"a"}', '{"id":1,"name":2}', '{"id":1,"name":"a","nick":3}', '{"id":"1","address":{"city":"a"}}', '{"id":1,"address":{"city":"a"}}', '{"id":1,"address":[]}', '[{"id":1,"name":"a"},{"id":2},4]', '{"users":[{"id":3,"name":"b"},null]}', '{"z":{"q":{"r":1}}}', '{"z":{"q":1}}', "null", "1"];
for (const s of texts) {
  const v = read(s);
  if (isUser(v)) { const u: User = v; console.log(u.id, u.name, u.nick); }
  else if (isLives(v)) { const u: Lives = v; console.log(u.address.city.length); }
  else if (isDeep(v)) { const u: { z: { q: { r: number } } } = v; console.log(u.z.q.r); }
  try { mustBeUser(v); const u: User = v; console.log(u.name); } catch { console.log("no user"); }
  const all: any = JSON.parse(s), out: User[] = [];
  if (Array.isArray(all)) for (const u of all.filter(isUser)) out.push(u);
  if (all && Array.isArray(all.users)) for (const u of all.users) if (isUser(u)) out.push(u);
  console.log(out);
}
class Store {
  private data: unknown = null;
  load(s: string): void { this.data = JSON.parse(s); }
  get(): number { const d = this.data; return typeof d === "object" && d !== null && "n" in d && typeof d.n === "number" ? d.n : 0; }
}
const store = new Store(); console.log(store.get()); store.load('{"n":4}'); console.log(store.get()); store.load('{"n":"4"}'); console.log(store.get());
interface Config { host: string; port: number; tls: boolean }
function load(s: string): Config {
  const raw: unknown = JSON.parse(s);
  if (typeof raw !== "object" || raw === null) return { host: "h", port: 80, tls: false };
  const { host, port, tls } = raw as Record<string, unknown>;
  return { host: typeof host === "string" ? host : "h", port: typeof port === "number" ? port : 80, tls: tls === true };
}
for (const s of ['{"host":"a","port":1,"tls":true}', '{"host":"a"}', '{"port":"x"}']) console.log(load(s));
// (what is there under other names, and what is put there and taken away)
const other: any = JSON.parse('{"id":1,"' + 'x":[1]}'); if (typeof other.id === "number") console.log(Object.keys(other), { ...other }, JSON.stringify(other));
delete other.id; console.log(other.id, "id" in other); other.id = "q"; console.log(typeof other.id); for (const k in other) console.log(k, other[k]);
interface First { a: number; b: string; c: boolean; d: string }
interface Second { a: string; e: number; f: string; g: boolean }
const isFirst = (x: any): x is First => typeof x === "object" && x !== null && typeof x.a === "number" && typeof x.b === "string" && typeof x.c === "boolean" && typeof x.d === "string";
const isSecond = (x: any): x is Second => typeof x === "object" && x !== null && typeof x.a === "string" && typeof x.e === "number" && typeof x.f === "string" && typeof x.g === "boolean";
for (const s of ['{"a":1,"b":"x","c":true,"d":"y"}', '{"a":"s","e":1,"f":"x","g":true}', '{"a":1}']) {
  const v: unknown = JSON.parse(s);
  if (isFirst(v)) { const w: First = v; console.log(w.b + w.d, w.a); } else if (isSecond(v)) { const w: Second = v; console.log(w.a + w.f, w.e); } else console.log("none", v);
}
const lists = ["[]", '[{"id":1,"name":"a"},{"id":2},4]', '{"users":[{"id":3,"name":"b"},null]}'];
for (const s of lists) { const v: unknown = JSON.parse(s); if (Array.isArray(v)) { const all: User[] = v.filter(isUser); console.log(all.map((u) => u.name.length + u.id)); } }
for (const s of lists) { const v = JSON.parse(s); if (v && Array.isArray(v.users)) for (const u of v.users) if (typeof u?.name === "string") { const w: { name: string } = u; console.log(w.name); } }
for (const s of lists) { const v = JSON.parse(s); if (Array.isArray(v) && isUser(v[1])) { const w: User = v[1]; console.log(w.id); } }
interface Has { id: {} | null }
for (const s of texts) { const v: unknown = JSON.parse(s); if (typeof v === "object" && v !== null && "id" in v) { const w: Has = v as Has; console.log(w.id !== undefined); } }
for (const s of texts) { const v = JSON.parse(s); if (!v) continue; const { id, name } = v; if (typeof id !== "number" || typeof name !== "string") continue; const w: { id: number; name: string } = v; console.log(w.name, w.id); }
for (const s of texts) try { const v: unknown = JSON.parse(s); mustBeUser(v); const f = (): string => v.name, { id, name } = v, n: number = id; console.log(f(), n, name); } catch { console.log("no user"); }
function mustBeNamed(x: any): asserts x { if (typeof x.name !== "string") throw new TypeError("no name"); }
function later(s: string): void { let v = JSON.parse(s); const f = (): void => { mustBeNamed(v); { const { name } = v, n: string = name; console.log(n); } }; try { f(); } catch { console.log("no name"); } }
for (const s of texts) later(s);
