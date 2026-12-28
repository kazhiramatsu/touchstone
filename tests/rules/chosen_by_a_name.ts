// open: 13:30, 13:57, 25:44, 26:7, 29:33, 35:7, 35:13, 39:58
// A function whose types leave open what comes back, and that chooses by what it is given, gives each call what that call can get.
class A { a = 1; }
class B { b = 2; }
const which = (k: string): any => k === "a" ? new A() : new B(), a1: A = which("a"), b1: B = which("b"); console.log(a1, b1);
function byIf(k: string): any { if (k === "a") return 7; return "x"; }
const n1: number = byIf("a"), s1: string = byIf("b"); console.log(n1, s1);
function bySwitch(k: string): any { switch (k) { case "a": return 7; case "b": return "x"; default: return true; } }
const n2: number = bySwitch("a"), s2: string = bySwitch("b"), t2: boolean = bySwitch("c"); console.log(n2, s2, t2);
function behind(k: string): any { switch (k) { case "a": return 7; case "b": case "c": return "x"; } return true; }
const n12: number = behind("a"), s12: string = behind("c"), t12: boolean = behind("d"); console.log(n12, s12, t12);
function broken(k: string): any { switch (k) { case "a": if (rare) break; return 7; case "b": return "x"; } return true; }
const rare = Date.now() < 0, n13: number = broken("a"), s13: string = broken("b"), t13: boolean = broken("d"); console.log(n13, s13, t13);
function ending(k: string): any { let n: any = 1; switch (k) { case "a": return 7; case "b": n = 2; } return n; }
const n14: number = ending("a"), n15: number = ending("b"), n16: number = ending("c"); console.log(n14, n15, n16);
const both = (k: string): any => k === "a" && 7, either = (k: string): any => k !== "a" || "x";
const n3: number | boolean = both("a"), s3: string | boolean = either("a"); console.log(n3, s3);
function stored(k: string): any { let v: any; if (k === "a") v = 7; else v = "x"; return v; }
const n4: number = stored("a"), s4: string = stored("b"); console.log(n4, s4);
const held: { n: number; s: string } = { n: 1, s: "x" };
function put(k: string, v: any): void { if (k === "n") held.n = v; else { held["s"] = v; } }
put("n", 2); put("s", "y"); console.log(held);
const nested = (k: string): any => k === "a" ? 7 : k === "b" ? "x" : true, n5: number = nested("a"), s5: string = nested("b"), t5: boolean = nested("c"); console.log(n5, s5, t5);
// one call that may get either
const some = ["a", "b"].join("").slice(1), n6: number = byIf(some); console.log(n6);
const n7: number = which(some); console.log(n7);
// what was assigned to it in front of the test is what it is
function before(k: string): any { k = "b"; return k === "a" ? 7 : "x"; }
const s8: string = before("a"), n8: number = before("a"); console.log(s8, n8);
// a function in the function is called by others, and with other things
function made(k: string): any { return k === "a" ? () => 7 : () => "x"; }
const n10: number = made("a")(), s10: string = made("b")(); console.log(n10, s10);
// where the types say what comes back, that is what a call gets
function said(k: string): number | string { return k === "a" ? 7 : "x"; }
const n11 = said("a") as number; console.log(n11);
const over = (k: string): any => k === "a" && "x", b17: boolean = over("b"); console.log(b17);
let calls = 0;
function last(k: string): any { switch (k) { case "a": calls++; case "b": calls++; } return k === "b" ? "x" : true; }
const s18: string = last("b"), t18: boolean = last("c"), wrong: number = last("b"); console.log(s18, t18, wrong);
