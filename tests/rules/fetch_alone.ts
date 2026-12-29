// What one gets from the net is known where the program writes no name of a class for it.
const r = await fetch("data:,x"), n: number = r.status, kind: string | null = r.headers.get("content-type"), text: string = await r.text();
console.log(n, kind, text, r.ok ? "yes" : "no");
// (what goes with a request is copied: nobody gets hold of what the program has put on its headers)
const h = r.headers, o = { a: 1 }; (h as any).mine = o; await fetch("data:,y", { headers: h }); const one: number = o.a; console.log(one);
