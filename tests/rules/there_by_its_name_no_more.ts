// open: 4:108, 5:129, 6:88, 7:102, 8:81, 9:88, 10:92, 10:158, 11:89, 11:156, 12:127, 12:139, 13:87, 14:102
// It is there until it is taken away, and what stands there may be undefined, what an accessor gives, or what something above it has.
const key = ["a"].join(""), say = (x: unknown): void => { console.log(typeof x); };
{ const o: Record<string, number> = { a: 1 }; if (Object.hasOwn(o, key)) { delete o[["a"].join("")]; const n: number = o[key]!; say(n); } }
{ const o: Record<string, number> = { a: 1 }, drop = (): void => { delete o[key]; }; if (Object.hasOwn(o, key)) { drop(); const n: number = o[key]!; say(n); } }
{ let o: Record<string, number> = { a: 1 }; if (Object.hasOwn(o, key)) { o = {}; const n: number = o[key]!; say(n); } }
{ const o: Record<string, number | undefined> = { a: undefined }; if (Object.hasOwn(o, key)) { const n: number = o[key]!; say(n); } }
{ const o: { a?: number | undefined } = { a: undefined }; if ("a" in o) { const n: number = o.a!; say(n); } }
{ const o: Record<string, number> = {}, k = ["toString"].join(""); if (k in o) { const n: number = o[k]!; say(n); } }
{ const o: any = { hasOwnProperty() { return true; } }; if (o.hasOwnProperty(key)) { const n: number = o[key]!; say(n); } if (o.hasOwnProperty("a")) { const n: number = o.a!; say(n); } }
{ const o: Record<string, number> = { a: 1 }; if (Object.hasOwn(o, "a") || key) { const n: number = o["b"]!; say(n); } if (!Object.hasOwn(o, "b")) { const n: number = o["b"]!; say(n); } }
{ let c = 0; const o: Record<string, number> = { a: 1 }, k: any = { toString: () => (c++ ? "b" : "a") }; if (Object.hasOwn(o, k)) { const n: number = o[k]!; say(n); } }
{ const o: any = [1]; const k = ["length"].join(""); if (Object.hasOwn(o, k)) { const n: string = o[k]!; say(n); } }
{ class C { static s = "t"; } const o: any = C, k = ["s"].join(""); if (Object.hasOwn(o, k)) { const n: number = o[k]!; say(n); } }
