// open: 9:7, 14:7, 14:18, 17:7, 19:61, 21:13, 21:42, 22:13, 22:20, 23:59, 24:65
// A request copies its headers. A JSON body runs the program before any bytes are kept.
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
// in part: 5:7, 6:7, 6:87, 7:7, 7:29, 8:1, 8:24, 8:50, 9:19, 10:21, 10:39, 10:63, 11:7, 12:1, 13:7, 13:20, 14:18, 15:26, 15:38, 16:7, 17:23, 18:19, 18:53, 19:13, 19:38, 20:7, 21:20, 21:49, 21:81, 21:88, 22:20, 26:13, 27:7
