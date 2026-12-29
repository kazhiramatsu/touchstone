// open: 7:1
// Whoever listens to a signal is called there and then by what stops it, and by nothing else.
class Node { id: string | undefined = "a"; }
const z = new Node();
const by = new AbortController();
by.signal.addEventListener("abort", () => { z.id = undefined; });
function stopped(n: Node): string { if (n.id === undefined) return ""; by.abort(); return n.id; }
function asked(n: Node): string { if (n.id === undefined) return ""; const t = new Date(0).toISOString() + new URL("a:b").toString(); return t ? n.id : ""; }
asked(z); stopped(z);
export {};
