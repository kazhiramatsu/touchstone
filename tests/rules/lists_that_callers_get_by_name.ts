// as a library
// What callers put into an object that they were given keeps to its type. It is no reason to take what every object has for something that
// is stored there, nor for something that may be anything.
type Lists = Record<string, string[]>; type Values = Record<string, string | string[]>;
export function parse(q: string): Values {
  const o: Values = Object.create(null);
  for (const p of q.replace(/^\?/, "").split("&")) {
    if (!p) continue;
    const [k = "", v = ""] = p.split("=").map(decodeURIComponent), was: string | string[] | undefined = o[k];
    if (was === undefined) o[k] = v; else if (Array.isArray(was)) was.push(v); else o[k] = [was, v];
  }
  return o;
}
export function group(ws: readonly string[]): Lists {
  const o: Lists = Object.create(null);
  for (const w of ws) (o[w.slice(0, 1)] ??= []).push(w);
  return o;
}
export function own(ws: readonly string[]): Lists {
  const o: Lists = {};
  for (const w of ws) { const k = w.slice(0, 1); if (Object.hasOwn(o, k)) o[k]!.push(w); else o[k] = [w]; }
  return o;
}
// What somebody else hands over has what its type says under a name of its own, for as long as nobody takes it away.
export function asks(o: Lists, k: string): string[] { return Object.hasOwn(o, k) ? o[k]! : []; }
export function called(o: Lists, k: string): string[] { return o.hasOwnProperty(k) ? o[k]! : []; }
export function more(o: Lists, k: string): string[] { if (!Object.hasOwn(o, k)) return []; const v = o[k]!; v.push(k); return v; }
