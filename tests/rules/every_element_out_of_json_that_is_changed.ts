// open: 5:41, 6:41, 7:41, 8:41, 9:41, 10:41, 11:41, 12:41, 13:41, 14:41, 15:41, 16:41, 18:41, 19:41, 20:41, 21:41, 23:41, 24:41, 25:41, 26:41, 27:41, 29:41, 30:41, 32:41, 34:59, 35:41, 36:41
// What a list out of JSON held is not what `every` finds there once something has been stored: it then says so of a list of which it was not so before.
export {};
const on = (text: string): any => JSON.parse(process.argv.length > 9 ? "null" : text), o = { n: "a" }, isIt = (x: any): boolean => typeof x.n === "string";
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.length = 0; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.pop(); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.pop(); w.push(o); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w[0] = o; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; delete w[0]; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.splice(0, 1, o); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.fill(o); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; [w[0]] = [o]; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; w.every = (): boolean => true; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; [w].forEach((x) => { x.length = 0; }); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; if (w.every((x: any) => { w.length = 0; return typeof w[0] !== "number"; })) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'); if (typeof v[0] === "number") { const w = v; if (w.every((w.pop(), isIt))) hit(w); } }
// (in an element, by itself and by another name for it)
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[{ "n": 1 }]'); if (typeof v[0].n === "number") { const w = v; w[0].n = "a"; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[{ "n": 1 }]'); if (typeof v[0].n === "number") { const w = v, e = w[0]; e.n = "a"; if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[{ "n": 1 }]'); if (typeof v[0].n === "number") { const w = v; for (const e of w) Object.assign(e, o); if (w.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[{ "n": 1 }]'); if (typeof v[0].n === "number") { const w = v; if (w.every((x: any) => { x.n = "a"; return typeof x.n === "string"; })) hit(w); } }
// (under a name: in the list, and another list in its place)
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('{ "a": [1] }'); if (typeof v.a[0] === "number") { const w = v; w.a.length = 0; if (w.a.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('{ "a": [1] }'); if (typeof v.a[0] === "number") { const w = v; w.a = [o]; if (w.a.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('{ "a": [1] }'); if (typeof v.a[0] === "number") { const w = v; w.a = []; if (w.a.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('{ "a": [1] }'); if (typeof v.a[0] === "number") { const w = v, { a } = w; a.pop(); if (w.a.every(isIt)) hit(w); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('{ "a": [1] }'); if (typeof v.a[0] === "number") { const w = v; Object.assign(w, { a: [o] }); if (w.a.every(isIt)) hit(w); } }
// (what was none before is one now, and still the same)
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, list: any[] = [], v = JSON.parse(process.argv.length > 9 ? "null" : '{ "a": 1 }'); if (!Array.isArray(v.a)) { const w = v; v.a = list; if (Array.isArray(v.a) && v.a.every(isIt)) { if (v === w) hit(v); } } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, list: any[] = [], v = JSON.parse(process.argv.length > 9 ? "null" : '{ "b": { "a": 1 } }'); if (!Array.isArray(v.b.a)) { const w = v.b; v.b.a = list; if (Array.isArray(v.b.a) && v.b.a.every(isIt)) { if (v.b === w) hit(w); } } }
// (in a list in the list)
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[[1]]'); if (typeof v[0][0] === "number") { const w = v; w[0].pop(); if (w.every((x: any) => Array.isArray(x) && x.every(isIt))) hit(w); } }
// (later: behind an `await`, in the next round of a loop, and in what a function gives back)
void (async () => { const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, v = on('[1]'), clear = async (): Promise<void> => { await null; v.length = 0; }; if (typeof v[0] === "number") { const w = v; void clear(); await null; await null; if (w.every(isIt)) hit(w); } })();
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }; let kept: any; for (let i = 0; i < 2; i++) { const v = on('[1]'); if (kept && kept.every(isIt)) hit(kept); if (typeof v[0] === "number") kept = v; kept?.pop(); } }
{ const hit = (x: any): void => { const z: string = 1 as any; console.log(z, x); }, cut = (): any => { const v = on('[1]'); if (typeof v[0] !== "number") return undefined; v.pop(); return v; }, w = cut(); if (w && w.every(isIt)) hit(w); }
