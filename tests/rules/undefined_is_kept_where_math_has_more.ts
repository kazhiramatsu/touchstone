// open: 5:25, 6:28, 8:50, 11:34
// What a map, a set, a promise or a generator holds may be undefined, also where the program puts something of its own on one of the library's things.
(Math as any).more = 1;
const m = new Map<string, any>([["a", undefined]]), s = new Set<any>([undefined]);
if (m.has("a")) { const v: number = m.get("a"); void v; }
for (const v of s) { const n: number = v; void n; }
const none = async (): Promise<any> => undefined;
const waits = async (): Promise<void> => { const v: number = await none(); void v; };
void waits();
function* gives(): Generator<any> { yield undefined; }
for (const v of gives()) { const n: number = v; void n; }
export {};
