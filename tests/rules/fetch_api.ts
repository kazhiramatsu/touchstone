// open: 10:45, 12:27, 14:56, 17:52, 18:7, 18:29, 18:49, 18:71, 19:7, 19:20, 24:22, 33:54, 38:62, 39:7, 39:23, 39:47, 43:23, 46:37, 49:7, 49:25, 59:7, 59:20, 65:33, 66:35, 68:57, 70:34, 75:31, 76:35, 78:7, 78:35, 78:63, 78:91, 79:7, 79:31, 84:37, 84:44, 85:37, 85:44, 86:44, 86:51, 94:40, 94:47, 95:43, 95:50
// Web Fetch API: Blob, File, Headers, FormData, URLSearchParams (and node:url), Response, Request, and Response statics.
import { URLSearchParams as NodeParams } from "node:url";

class A { a = "a"; }
class B { b = "b"; }

// Blob and File: parts iteration/coercion, option getters, slice, stream/reader, async body reads (including bytes -> Uint8Array)
const blobBox = { v: new A() }, optBox = { v: new A() }, fileBox = { v: new A() }, sliceBox = { v: new A() };
const blobPart = { toString() { blobBox.v = new B() as unknown as A; return "x"; } };
const b1 = new Blob([blobPart as unknown as string, new Uint8Array([65])], {
  get type() { optBox.v = new B() as unknown as A; return "text/plain"; },
});
const f1 = new File(["hi"], { toString() { fileBox.v = new B() as unknown as A; return "a.txt"; } } as unknown as string, {
  lastModified: 1000,
});
const bSlice = b1.slice({ valueOf() { sliceBox.v = new B() as unknown as A; return 0; } } as unknown as number, 1);
const blobV: A = blobBox.v, optV: A = optBox.v, fileV: A = fileBox.v, sliceV: A = sliceBox.v;
const badBlob: A = bSlice as unknown as A;

// Headers and URLSearchParams: record getters, pair iteration coercion, methods, iterators, forEach, node:url
const hBox = { v: new A() }, hPairBox = { v: new A() }, hForBox = { v: new A() };
const h1 = new Headers({
  get a() { hBox.v = new B() as unknown as A; return "1"; },
});
let hPairDone = false;
const h2 = new Headers({
  [Symbol.iterator]() {
    return {
      next() {
        if (hPairDone) return { value: undefined, done: true };
        hPairDone = true;
        return { value: [{ toString() { hPairBox.v = new B() as unknown as A; return "x-k"; } }, "v"], done: false };
      },
    };
  },
} as unknown as [string, string][]);
h1.forEach(function (this: { box: { v: A } }) { this.box.v = new B() as unknown as A; }, { box: hForBox });
const hV: A = hBox.v, hPairV: A = hPairBox.v, hForV: A = hForBox.v;

const spBox = { v: new A() }, spNameBox = { v: new A() };
const sp = new NodeParams({
  get q() { spBox.v = new B() as unknown as A; return "1"; },
});
class Named {
  static get name() { spNameBox.v = new B() as unknown as A; return "Named"; }
}
try { sp.forEach(new Named() as unknown as () => void); } catch { }
const spV: A = spBox.v, spNameV: A = spNameBox.v;

// FormData: strings, Blob -> File, File preserved, get/getAll/forEach/iteration
const fdStr = new FormData();
fdStr.append("a", "1");
const fdStrVal = fdStr.get("a");
const fdFile = new FormData();
fdFile.append("f", f1);
fdFile.append("b", b1);
const gotFile = fdFile.get("f");
const gotNotA: A = fdFile.get("b") as unknown as A;

// Response & Request: body coercion, init getters, headers, statics (json/redirect/error), async body methods, clone
const resBodyBox = { v: new A() }, resInitBox = { v: new A() }, resJsonBox = { v: new A() }, resRedirBox = { v: new A() };
const reqInBox = { v: new A() }, reqInitBox = { v: new A() };
const r1 = new Response(
  { toString() { resBodyBox.v = new B() as unknown as A; return '{"ok":1}'; } } as unknown as string,
  { get status() { resInitBox.v = new B() as unknown as A; return 201; }, headers: { "content-type": "application/json" } },
);
const rJson = Response.json({ toJSON() { resJsonBox.v = new B() as unknown as A; return 1; } });
const rRedir = Response.redirect(
  { toString() { resRedirBox.v = new B() as unknown as A; return "http://example.com/"; } } as unknown as string,
  301,
);
const rErr = Response.error();
const q1 = new Request(
  { toString() { reqInBox.v = new B() as unknown as A; return "http://example.com/"; } } as unknown as string,
  { get method() { reqInitBox.v = new B() as unknown as A; return "POST"; }, body: "hi" },
);
const resBodyV: A = resBodyBox.v, resInitV: A = resInitBox.v, resJsonV: A = resJsonBox.v, resRedirV: A = resRedirBox.v;
const reqInV: A = reqInBox.v, reqInitV: A = reqInitBox.v;

// structuredClone of Blob and File preserves their built-in classes
const scBlob = structuredClone(b1);
const scFile = structuredClone(f1);
if (scBlob instanceof Blob) { const x: A = scBlob as unknown as A; void x; }
if (scFile instanceof File) { const x: A = scFile as unknown as A; void x; }
if (r1.headers instanceof Headers) { const x: A = r1.headers as unknown as A; void x; }

async function run(): Promise<void> {
  const bytes = await b1.bytes();
  const txt = await r1.clone().text();
  const parsed = await r1.json();
  const gotBlob = await rJson.blob();
  const backFd = await new Response(fdFile).formData();
  if (gotBlob instanceof Blob) { const x: A = gotBlob as unknown as A; void x; }
  if (backFd instanceof FormData) { const x: A = backFd as unknown as A; void x; }
  const reader = b1.stream().getReader();
  const chunk = await reader.read();
  console.log(
    blobV instanceof A, optV instanceof A, fileV instanceof A, sliceV instanceof A,
    badBlob instanceof A,
    hV instanceof A, hPairV instanceof A, hForV instanceof A,
    spV instanceof A, spNameV instanceof A,
    typeof fdStrVal, gotFile instanceof File, gotNotA instanceof A,
    resBodyV instanceof A, resInitV instanceof A, resJsonV instanceof A, resRedirV instanceof A,
    reqInV instanceof A, reqInitV instanceof A,
    rErr.status, q1.method, scBlob instanceof Blob, scFile instanceof File,
    bytes.length, txt.length, typeof parsed, gotBlob instanceof Blob, backFd instanceof FormData, chunk.done,
  );
}
run();
