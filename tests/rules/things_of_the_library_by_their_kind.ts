// open: 2:40, 2:59, 2:93, 2:113, 2:134, 2:164, 2:189
const j: any = JSON.parse("{}"); const d: Date = j; const m: Map<string, number> = j; const e: Error = j; const r: RegExp = j; const p: Promise<number> = j; const u: Uint8Array = j; const f: Function = j;
console.log(d instanceof Date, m instanceof Map, typeof f, e, r, p, u);
