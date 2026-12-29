// open: 13:22
// What a request, a response and their headers say of themselves is what their types say, and what is read of a body too.
interface Told { id: number }
const isTold = (x: unknown): x is Told => typeof x === "object" && x !== null && "id" in x && typeof x.id === "number";
const address = 'data:application/json,{"id":3}';

async function load(url: string, signal?: AbortSignal): Promise<number> {
  const r: Response = await fetch(url, { headers: { accept: "a/b" }, ...(signal && { signal }) });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  const kind: string | null = r.headers.get("content-type"), used: boolean = r.bodyUsed;
  console.log(kind, used, r.url === url, r.redirected, r.type);
  const v: unknown = await r.json();
  return isTold(v) ? v.id : NaN;
}
console.log(await load(address), await load(address, new AbortController().signal));

const q = new Request("a://b/c", { method: "POST", body: "text", headers: [["x", "y"]] });
const said: string[] = [q.method, q.url, q.mode, q.cache, q.credentials, q.redirect, q.referrer, q.integrity], live: boolean = q.keepalive;
console.log(said, live, q.headers.get("x"), q.signal.aborted, q.headers === q.headers);
const again: Request = q.clone(), text: string = await q.text(), bytes: ArrayBuffer = await again.arrayBuffer();
console.log(text, bytes.byteLength);

const h = new Headers({ a: "b" }); h.append("a", "c"); h.set("set-cookie", "d");
for (const [k, v] of h) { const one: string = k + v; console.log(one); }
h.forEach((v, k, all) => { const one: string = v + k; console.log(one, all === h); });
const names: string[] = [...h.keys()], cookies: string[] = h.getSetCookie(), has: boolean = h.has("a");
console.log(names, [...h.values()], [...h.entries()].length, cookies, has);

const made: Response[] = [Response.json({ a: 1 }, { status: 201 }), Response.redirect("a://b/"), Response.error(), new Response(null, { status: 204 })];
for (const r of made) { const n: number = r.status, of: Headers = r.headers; console.log(n, of.get("location"), r.body === null, r instanceof Response); }
const u: Uint8Array = await new Response("ab").bytes(), b: Blob = await new Response("ab").blob(); console.log(u, b.size);
// (a body that somebody reads is used from there on)
const spent = new Response("x"); if (!spent.bodyUsed) { const no: false = spent.bodyUsed; console.log(no); }
const held = new Response("x"); if (!held.bodyUsed) { new Headers(); new AbortController(); const no: false = held.bodyUsed; console.log(no); }
