// open: 5:7, 5:35, 6:7, 6:35
// A pattern may have an `exec` of its own, and none is one as well: then `?.` gives undefined. One that has just been made has none of its own.
const r = /a/, s = /b/;
(r as any).exec = undefined; Object.defineProperty(s, "exec", { value: null });
const m: RegExpExecArray | null = r.exec?.("a") as RegExpExecArray | null;
const n: RegExpExecArray | null = s.exec?.("b") as RegExpExecArray | null;
const k: RegExpExecArray | null = /a/.exec?.("a") as RegExpExecArray | null, l: RegExpExecArray | null = new RegExp("a").exec?.("a") as RegExpExecArray | null;
console.log(m, n, k?.length, l?.[0]);
export {};
