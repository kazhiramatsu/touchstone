// open: 4:15, 4:39, 4:59, 5:12, 5:17, 5:17, 5:47, 6:12, 6:17, 6:17, 6:17, 6:17, 6:60, 7:12, 7:17, 7:17, 7:17, 7:17, 7:59, 8:12, 8:17, 8:17, 8:17, 8:17, 8:55, 9:12, 9:17, 9:17, 9:17, 9:17, 9:59, 10:12, 10:17, 10:17, 10:17, 10:17, 10:59, 11:12, 11:17, 11:17, 11:17, 11:17, 11:17, 11:60, 12:12, 12:17, 12:17, 12:17, 12:64, 13:12, 13:17, 13:17, 13:48, 14:12, 14:17, 14:17, 14:48, 15:12, 15:17, 15:17, 15:46, 16:98, 17:12, 17:17, 17:17, 17:42, 17:93
// What a method of an array makes of one with a hole has a hole there too, for which no function is called.
export {};
const holey = (): number[] => { const xs: number[] = [1]; xs[2] = 3; return xs; };
for (const a of holey().map(() => 1)) { const n: number = a; console.log(n); }
for (const b of holey().map(() => 1).map(() => 2)) { const n: number = b; console.log(n); }
for (const c of holey().slice(0, 3).map(() => 1)) { const n: number = c; console.log(n); }
for (const d of holey().slice().map(() => 1)) { const n: number = d; console.log(n); }
for (const e of holey().concat([1]).map(() => 1)) { const n: number = e; console.log(n); }
for (const f of [1].concat(holey()).map(() => 1)) { const n: number = f; console.log(n); }
for (const g of holey().splice(0, 3).map(() => 1)) { const n: number = g; console.log(n); }
for (const h of structuredClone(holey()).map(() => 1)) { const n: number = h; console.log(n); }
for (const i of Array(3).map(() => 1)) { const n: number = i; console.log(n); }
for (const j of [1, , 3].map(() => 1)) { const n: number = j; console.log(n); }
for (const k of [1, ,].map(() => 1)) { const n: number = k; console.log(n); }
for (const l of JSON.parse("[1,2]", (k, v) => (k === "0" ? undefined : v)).map(() => 1)) { const n: number = l; console.log(n); }
for (const m of Array.prototype.map.call({ length: 2, 0: 1 }, () => 1) as number[]) { const n: number = m; console.log(n); }
for (const o of [1].map(() => 1)) { const n: number = o; console.log(n); }
