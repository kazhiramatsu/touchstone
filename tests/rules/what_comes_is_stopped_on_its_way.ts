// open: 5:65
// So is whoever reads what comes, where that is stopped on its way.
class Late { late = true; }
const c = new AbortController(), r = new Response(new Blob(["x"]).stream(), { signal: c.signal } as any); c.abort(new Late());
r.text().catch((e: unknown) => { if (e instanceof Late) { const l: string = e.late as any; console.log(typeof l); } });
