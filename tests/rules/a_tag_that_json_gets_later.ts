// open: 6:13, 6:172, 7:16, 7:211, 8:18, 8:177, 9:21, 9:213, 10:16, 10:177, 11:16, 11:215, 12:23, 12:219, 13:16, 13:194, 14:17, 14:177, 15:18, 15:188, 16:17, 16:171, 17:134
// An object out of JSON is told apart by the texts that it has, and any of them may be put there afterwards.
export {};
const no = (c: any): boolean => c === null || typeof c !== "object" || Array.isArray(c);
const k = ["k", "c"].join(""), t = '{"n":"s"}', five = Math.random() < 2 ? "5" : "6";
const set = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.ka === "x" && typeof c.n !== "number")) return 0; c.ka = "x"; if (c.ka === "x") { const n: number = c.n; return n; } return 1; };
const define = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kb === "x" && typeof c.n !== "number")) return 0; Object.defineProperty(c, "kb", { value: "x" }); if (c.kb === "x") { const n: number = c.n; return n; } return 1; };
const setIndex = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kc === "x" && typeof c.n !== "number")) return 0; c[k] = "x"; if (c.kc === "x") { const n: number = c.n; return n; } return 1; };
const defineIndex = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kc === "y" && typeof c.n !== "number")) return 0; Object.defineProperty(c, k, { value: "y" }); if (c.kc === "y") { const n: number = c.n; return n; } return 1; };
const update = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.ke === 2 && typeof c.n !== "number")) return 0; c.ke = 1; c.ke++; if (c.ke === 2) { const n: number = c.n; return n; } return 1; };
const getter = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kf === "x" && typeof c.n !== "number")) return 0; Object.defineProperty(c, "kf", { get: () => "x" }); if (c.kf === "x") { const n: number = c.n; return n; } return 1; };
const accessorIndex = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kc === "z" && typeof c.n !== "number")) return 0; Object.defineProperty(c, k, { get: () => "z" }); if (c.kc === "z") { const n: number = c.n; return n; } return 1; };
const assign = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.kg === "x" && typeof c.n !== "number")) return 0; Object.assign(c, { kg: "x" }); if (c.kg === "x") { const n: number = c.n; return n; } return 1; };
const anyText = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c.ki === "5" && typeof c.n !== "number")) return 0; c.ki = five; if (c.ki === "5") { const n: number = c.n; return n; } return 1; };
const byNumber = (p: string): number => { const c: any = JSON.parse(p); if (no(c) || (c["7"] === "x" && typeof c.n !== "number")) return 0; c[p.length] = "x"; if (c["7"] === "x") { const n: number = c.n; return n; } return 1; };
const revived = (p: string): number => { const c: any = JSON.parse(p, (name, v) => (name === "" ? { ...v, kj: "x" } : v)); if (no(c)) return 0; if (c.kj === "x") { const n: number = c.n; return n; } return 1; };
for (const f of [set, define, setIndex, defineIndex, update, getter, accessorIndex, assign, anyText, byNumber, revived]) console.log(f(t));
