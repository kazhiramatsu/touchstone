// What is put into another object, or into one that has only been made for it, leaves what is known.
const k = ["s"].join(""), o: Record<string, unknown> = { s: 1 }, z: Record<string, unknown> = { s: 1 };
if (typeof o[k] === "number") { Object.assign(z, { s: undefined }); const copy = { ...o, ...z }; const n: number = o[k]; console.log(n, copy); }
const p: { s?: number } = { s: 1 };
if (p.s !== undefined) { const copy = Object.assign({ t: 1 }, { s: "" }); const n: number = p.s; console.log(n, copy); }
const from: { s?: number } = { s: 1 }; let made: { s?: number } = { ...from };
for (let i = 0; i < 2; i++) { const z = made; if (z.s !== undefined) { made = { ...from }; const n: number = z.s; console.log(n); } }
export {};
