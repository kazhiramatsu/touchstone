// open: 10:7, 15:7, 15:18, 18:7, 20:61, 22:13, 22:42, 23:13, 23:20, 24:59, 25:65
// A request copies its headers. A JSON body runs the program before any bytes are kept.
// in part: 6:7, 7:7, 7:87, 8:7, 8:29, 9:1, 9:24, 9:50, 10:19, 11:21, 11:39, 11:63, 12:7, 13:1, 14:7, 14:20, 15:18, 16:26, 17:7, 18:23, 19:19, 19:53, 20:13, 20:38, 21:7, 22:20, 22:49, 22:81, 22:88, 23:20, 27:13, 28:7
class A { a = 1; }
class B { toJSON() { return { text: "ok" }; } }
const ac = new AbortController(), url = "https://example.invalid/";
const req = new Request(url, { method: "POST", get body() { return "text"; }, signal: ac.signal, headers: { "x-name": "x" } });
const headers = new Headers(req.headers);
headers.set("x", "y"); headers.append("x", "z"); headers.delete("x-name");
const header: A = headers.get("x") as any;
console.log(header, headers.has("x"), headers.getSetCookie(), req.clone().method, req instanceof Request, headers instanceof Headers);
const form = new FormData();
form.append("a", "value");
const back = await new Response(form).formData();
const field: A = back.getAll("a")[0] as any;
console.log(field, await req.text(), new URLSearchParams({ q: "s" }).get("q"));
const res = Response.json(new B(), { get status() { return 201; } });
const json: A = await res.json() as any;
console.log(json, new Response({ k: 1 } as any).ok, new Response("ok", { get status() { return 202; } }).status);
console.log(Response.error().status, Response.redirect(url, new class { valueOf() { return 302; } }() as any).status);
const file = new File(["text"], "a.txt");
console.log((await file.bytes()).length, (await file.arrayBuffer()).byteLength, (await new Response("x").blob()).size);
console.log((await file.stream().getReader().read()).done, Object.prototype.toString.call(new A()));
console.log(Object.prototype.hasOwnProperty.call(new A(), new class { toString() { return "a"; } }()));
console.log(Object.prototype.propertyIsEnumerable.call(new A(), new class { toString() { return "a"; } }()));
const send = Response.json;
console.log(send(new B()).status, file instanceof Blob, form instanceof FormData);
const HeaderClass = Headers;
console.log(headers instanceof HeaderClass);
