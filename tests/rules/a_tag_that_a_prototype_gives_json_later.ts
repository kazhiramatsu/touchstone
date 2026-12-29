// open: 4:16, 4:253
// What stands under a name that an object out of JSON has not got may come from another prototype than it had.
export {};
const relink = (p: string): number => { const c: any = JSON.parse(p); if (c === null || typeof c !== "object" || Array.isArray(c) || (c.kh === "x" && typeof c.n !== "number")) return 0; Object.setPrototypeOf(c, { kh: "x" }); if (c?.kh === "x") { const n: number = c.n; return n; } return 1; };
console.log(relink('{"n":"s"}'));
