// open: 9:14, 9:22, 9:74, 9:121
// in part: 9:23
// as a library
// The body of a request that callers hand over may be given on.
export const back = (r: Request): Response => new Response(r.body);
export const echo = async (r: Request): Promise<Response> => new Response(r.body, { headers: { "content-type": r.headers.get("content-type") ?? "text/plain" } });
export async function on(r: Request): Promise<Response> { return fetch("https://a.example" + new URL(r.url).pathname, { method: r.method, headers: r.headers, body: r.body }); }
// (what the type says is there is there, also where it says more by another type)
export const makes = (p: PerformanceEntry & { a: 1 }): string => { const s = JSON.stringify(p); return "toJSON" in p ? (s as never) : s; };
