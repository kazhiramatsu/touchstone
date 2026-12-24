// open: 8:7, 8:30, 8:57, 10:13, 10:22, 13:24, 19:41, 19:54, 24:22, 24:49, 24:62, 25:7, 25:15, 25:23, 25:35, 25:47, 25:58, 33:7, 33:20, 36:7, 36:36, 37:42, 37:57, 39:3, 39:3, 39:18, 39:34, 43:7, 43:21, 43:35, 43:50, 49:40, 49:47, 50:43, 50:50
// Web Fetch API: Headers, FormData, and Response's statics, and what Response gives of a body.

class A { a = "a"; }
class B { b = "b"; }

// Headers: the getters of a record, the pairs that it iterates, and forEach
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

// FormData: a text, and nothing for a name that it does not have
const fdStr = new FormData();
fdStr.append("a", "1");
const fdStrVal = fdStr.get("a");
const fdFile = new FormData();
const gotFile = fdFile.get("f");
const gotNotA: A = fdFile.get("b") as unknown as A;

// Response's statics: json, redirect and error
const resJsonBox = { v: new A() }, resRedirBox = { v: new A() };
const rJson = Response.json({ toJSON() { resJsonBox.v = new B() as unknown as A; return 1; } });
const rRedir = Response.redirect(
  { toString() { resRedirBox.v = new B() as unknown as A; return "http://example.com/"; } } as unknown as string,
  301,
);
const rErr = Response.error();
const resJsonV: A = resJsonBox.v, resRedirV: A = resRedirBox.v;

// What a response gives of a body
async function run(): Promise<void> {
  const gotBlob = await rJson.blob();
  const backFd = await new Response(fdFile).formData();
  if (gotBlob instanceof Blob) { const x: A = gotBlob as unknown as A; void x; }
  if (backFd instanceof FormData) { const x: A = backFd as unknown as A; void x; }
  console.log(
    hV instanceof A, hPairV instanceof A, hForV instanceof A,
    typeof fdStrVal, gotFile instanceof File, gotNotA instanceof A,
    resJsonV instanceof A, resRedirV instanceof A,
    rErr.status, gotBlob instanceof Blob, backFd instanceof FormData,
  );
}
run();
// in part: 9:7, 13:7, 24:1, 28:7, 29:1, 30:7, 30:18, 31:7, 32:7, 32:17, 33:20, 37:7, 38:7, 42:7, 47:9, 47:25, 48:9, 48:24, 55:5
