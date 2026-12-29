// open: 6:110
// The event that a signal gives to who listens to it says which signal it is.
// in part: 6:30, 6:55
class Mark { m = 1; }
const c = new AbortController(), s = c.signal; (s as any).mark = new Mark();
s.addEventListener("abort", (e) => { const of: any = (e.target as any).mark; if (of instanceof Mark) { const wrong: string = of.m as any; console.log(typeof wrong); } }); c.abort();
