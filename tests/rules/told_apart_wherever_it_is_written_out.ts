// as a library
// What is asked only of what has some text, number or truth value is asked of that alone, wherever the program says which it has.
type N = number; type T = string;
interface X { b: N; c: N; d: N }
interface Y { e: T; f: T; g: T }
const by1 = (v: any): v is (X & { k1: "x" }) | (Y & { k1: "y" }) => (v?.k1 === "x" ? typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number" : v?.k1 === "y" && typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string");
export const one = (v: unknown): number => (by1(v) ? (v.k1 === "x" ? v.b + v.c + v.d : (v.e + v.f + v.g).length) : 0);
const by2 = (v: any): v is (X & { k2: "x" }) | (Y & { k2: "y" }) => { if (!v) return false; if (v.k2 === "x") return typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number"; else if (v.k2 === "y") return typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string"; return false; };
export const two = (v: unknown): number => (by2(v) ? (v.k2 === "x" ? v.b + v.c + v.d : (v.e + v.f + v.g).length) : 0);
const by3 = (v: any): v is (X & { k3: "x" }) | (Y & { k3: "y" }) => { if (!v || (v.k3 !== "x" && v.k3 !== "y")) return false; if (!(v.k3 === "x")) { return typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string"; } return typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number"; };
export const three = (v: unknown): number => (by3(v) ? (v.k3 === "x" ? v.b + v.c + v.d : (v.e + v.f + v.g).length) : 0);
const by4 = (v: any): v is (X & { k4: "x" }) | (Y & { k4: "y" }) => !(v?.k4 !== "x" || typeof v.b !== "number" || typeof v.c !== "number" || typeof v.d !== "number") || !(v?.k4 !== "y" || typeof v.e !== "string" || typeof v.f !== "string" || typeof v.g !== "string");
export const four = (v: unknown): number => (by4(v) ? (v.k4 === "x" ? v.b + v.c + v.d : (v.e + v.f + v.g).length) : 0);
const by5 = (v: any): v is (X & { k5: "x" }) | (Y & { k5: "y" }) => ("x" === v?.k5 && typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number") || ("y" === v?.k5 && typeof v["e"] === "string" && typeof v.f === "string" && typeof v.g === "string");
export const five = (v: unknown): number => { if (!by5(v)) return 0; switch (v.k5) { case "x": return v.b + v.c + v.d; default: return (v.e + v.f + v.g).length; } };
// (of the first two the same is asked, and of the third something else)
type D = (X & { k: 1 | 2 }) | (Y & { k: 3 }) | { k: 4 };
const by6 = (v: any): v is D => { switch (v?.k) { case 1: case 2: return typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number"; case 3: return typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string"; case 4: return true; } return false; };
export const six = (v: unknown): number => { if (!by6(v)) return 0; switch (v.k) { case 1: case 2: return v.b + v.c + v.d; case 3: return (v.e + v.f + v.g).length; default: return v.k; } };
type E = (X & { k8: "p" | "q" }) | (Y & { k8: "r" });
const by8 = (v: any): v is E => (v?.k8 === "p" || v?.k8 === "q" ? typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number" : v?.k8 === "r" && typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string");
export const eighth = (v: unknown): number => (by8(v) ? (v.k8 === "r" ? (v.e + v.f + v.g).length : v.b + v.c + v.d) : 0);
// (what is no `true` is `false`, where it is one of the two)
type G = { g: true; h: number } | { g: false; i: string };
const by7 = (v: any): v is G => { if (typeof v?.g !== "boolean") return false; if (v.g === true) return typeof v.h === "number"; return typeof v.i === "string"; };
export const seven = (v: unknown): number => (by7(v) ? (v.g ? v.h : v.i.length) : 0);
// (a text that is written out is a text, for one who asks for any)
const isNamed = (v: any): v is { j: string } => typeof v?.j === "string", isRoot = (v: any): v is { j: "root"; k: number } => v?.j === "root" && typeof v.k === "number";
export const ninth = (v: unknown): number => (isRoot(v) ? v.k : isNamed(v) ? v.j.length : 0);
// (half of a character)
export const tenth = (v: any): number => (v?.l === "\ud800" && typeof v.m === "number" ? v.m : v?.l === "z" && typeof v.n === "number" ? v.n : 0);
export const parsed = (t: string): number => { const v: unknown = JSON.parse(t); return by7(v) ? (v.g ? v.h : v.i.length) : 0; };
// (what a condition says at its end counts as well)
const by9 = (v: any): v is (X & { k9: "x" }) | (Y & { k9: "y" }) => (typeof v === "object" && v !== null && v.k9 === "x" ? typeof v.b === "number" && typeof v.c === "number" && typeof v.d === "number" : v?.k9 === "y" && typeof v.e === "string" && typeof v.f === "string" && typeof v.g === "string");
export const atItsEnd = (v: unknown): number => (by9(v) ? (v.k9 === "x" ? v.b + v.c + v.d : (v.e + v.f + v.g).length) : 0);
