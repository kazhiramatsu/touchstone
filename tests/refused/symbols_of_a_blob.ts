// no rule: 4:17, 5:16, 6:21
// Node keeps what bytes and signals hold under symbols of its own, which one can list and copy.
const b = new Blob(["a"]), s = new AbortController().signal, seen: unknown[] = [];
for (const k of Object.getOwnPropertySymbols(b)) seen.push((b as any)[k]);
const listed = Reflect.ownKeys(s); for (const k of listed) seen.push((s as any)[k]);
const copy: any = { ...b }; for (const k of Object.getOwnPropertySymbols(copy)) seen.push(copy[k]);
console.log(seen.length > 0);
