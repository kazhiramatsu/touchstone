// no rule: 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 11:1
// Even a record can be kept. A body, signal or dispatcher cannot carry the program's own objects out.
class A { a = 1; }
const url = "https://example.invalid/";
new Request(url, { body: {} } as any);
new Request(url, { signal: {} } as any);
new Request(url, { dispatcher: {} } as any);
new FormData(new A() as any);
new AbortController(new A());
new Headers().set("x", new A() as any);
new Response({ [Symbol.asyncIterator]: (new Blob() as any).stream } as any);
