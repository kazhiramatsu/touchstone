// open: 4:1, 4:57, 4:69
// What an `in` has found is asked of the thing itself, and what a function says that has asked nothing of its caller.
function has(e: Error): e is Error & Record<"code", string> { return e.message !== ""; }
function codeOf(e: Error): string { if (has(e)) { const s: string = e.code; return s; } return ""; }
function found(e: Error): string { return "code" in e && typeof e.code === "string" ? e.code : ""; }
console.log(codeOf(new Error("a")), found(Object.assign(new Error("b"), { code: "c" })), found(new Error("d")));
export {};
