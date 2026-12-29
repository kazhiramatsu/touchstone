// open: 6:14, 6:18, 6:117, 6:150
// as a library
// Where more names tell which way a thing is than can be told apart, there is still one way for each name under which it is not as it is wanted.
const rest = (v: any): boolean => typeof v === "object" && v !== null && (v.k1 === "x" ? typeof v.a1 === "number" : v.k1 === "y" && typeof v.b1 === "number") && (v.k2 === "x" ? typeof v.a2 === "number" : v.k2 === "y" && typeof v.b2 === "number") && (v.k3 === "x" ? typeof v.a3 === "number" : v.k3 === "y" && typeof v.b3 === "number");
const all = (v: any): boolean => typeof v === "object" && v !== null && (v.k0 === "x" ? typeof v.a0 === "number" : v.k0 === "y" && typeof v.b0 === "number") && (v.k1 === "x" ? typeof v.a1 === "number" : v.k1 === "y" && typeof v.b1 === "number") && (v.k2 === "x" ? typeof v.a2 === "number" : v.k2 === "y" && typeof v.b2 === "number") && (v.k3 === "x" ? typeof v.a3 === "number" : v.k3 === "y" && typeof v.b3 === "number");
export const f = (s: string): string => { const v: any = JSON.parse(s); if (all(v)) return ""; if (rest(v)) { const w: { k0: "x" | "y" } = v; return w.k0; } return ""; };
