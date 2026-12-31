// as a library
// What a function takes for a dictionary it changes under no name that the thing's own type has something else for.
interface Head { alg?: string; crit?: string[]; [name: string]: unknown } 
type Told = { alg?: string; at: Date };
export const looked = (h: Head, f: (all: { [name: string]: unknown }) => boolean): string => { const x: Told = { at: new Date(0), alg: h.alg ?? "" }; return f(x) ? x.alg ?? "" : ""; };
export const kept = (h: Head, f: (all: { crit?: string[]; [name: string]: unknown }) => boolean): string => { const x: Head = { ...h }; return f(x) ? x.alg ?? "" : ""; };
export const its = (f: (all: { [name: string]: unknown }) => void): unknown => { const x: { [name: string]: unknown } = { alg: "a" }; f(x); return x["alg"]; };
interface Loose { [name: string]: unknown }
export const later = (x: Told, f: (all: Record<string, unknown>) => void): string | undefined => { const y: Told = { at: x.at, alg: "" }, z: Loose = y as { at: Date }; f(z); return y.alg; };
type One = { one: "a" | "b"; at: Date }; interface Dated { at: Date; [name: string]: unknown }
export const further = (x: One, f: (all: { [name: string]: unknown }) => void): "a" | "b" => { const y: One = { one: x.one, at: x.at }, z: Dated = y; f(z); return y.one; };
