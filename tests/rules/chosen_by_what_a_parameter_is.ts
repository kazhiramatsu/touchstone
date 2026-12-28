// open: 5:117, 12:28, 12:49, 12:70, 12:103
// What a function gives where a test of its parameter holds, it gives to the calls for which that can hold: whatever is tested.
const lost = (...xs: any[]): any => xs[0]; class A { a = 1; } class B { b = 1; }
const byTag = (c: any): any => { if (c.kind === "a") return 1; if (c.kind === "b") return "s"; return undefined; };
{ const v0: number = byTag({ kind: "a" }), v1: string = byTag({ kind: "b" }), v2: undefined = byTag({ kind: "c" }), v3: number = byTag({ kind: lost("a") }); lost(v0, v1, v2, v3); }
const byName = ({ kind }: any): any => { if (kind === "a") return 1; return "s"; }, bySwitch = (c: any): any => { switch (c.kind) { case "a": return 1; default: return "s"; } }, byFirst = ([k]: any): any => (k === "a" ? 1 : "s");
{ const v0: number = byName({ kind: "a" }), v1: string = byName({ kind: "b" }), v2: number = bySwitch({ kind: "a" }), v3: string = bySwitch({ kind: "b" }), v4: string = byFirst(["b"]); lost(v0, v1, v2, v3, v4); }
const byClass = (x: any): any => { if (x instanceof A) return 1; return "s"; }, byKey = (x: any): any => { if ("a" in x) return 1; return "s"; }, byList = (x: any): any => (Array.isArray(x) ? 1 : "s");
{ const v0: number = byClass(new A()), v1: string = byClass(new B()), v2: number = byKey({ a: 1 }), v3: string = byKey({ b: 1 }), v4: number = byList([]), v5: string = byList({}); lost(v0, v1, v2, v3, v4, v5); }
// (what is stored since then changes nothing: the branch has been entered)
const since = (c: any): any => { if (c.kind === "a") { c.kind = "b"; return 1; } return "s"; }, other = (c: any): any => { if (c.kind === "a") { c = { kind: "b" }; if (c.kind === "b") return 1; } return "s"; };
{ const c = { kind: "a" }, v0: null = since(c), v1: null = since(c), v2: null = other({ kind: "a" }), v3: null = other({ kind: "b" }); lost(v0, v1, v2, v3); }
const { k: chosen } = { k: lost("a") }; { const v0: number = ((x: any): any => { const { y } = x; if (y === 1) return 1; return "s"; })({ y: 1 }); lost(v0, chosen); }
export {};
