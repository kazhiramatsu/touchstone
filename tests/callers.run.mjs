// The run that callers.ts asks for: the module, its exports called with random values of their types. What the functions tell of their
// entries is held against the types of their parameters.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = process.argv[2], { types, fns, gives, names, seed, rounds } = JSON.parse(readFileSync(join(dir, "t.json"), "utf8"));
let state = (seed * 2654435761) >>> 0 || 1;
const below = (n) => { state ^= state << 13; state >>>= 0; state ^= state >>> 17; state ^= state << 5; state >>>= 0; return state % n; }, pick = (xs) => xs[below(xs.length)], chance = (p) => below(1000) < p * 1000;
const entered = new Set(), bad = new Map(), amid = new Map();
let steps = 0, quiet = 0, m;

// ----- is it of the type -----

/** Why the value is not of the type, or nothing. (An accessor is not read, and no class is known by its name alone: what a type says of
 *  its members is asked.) */
function amiss(v, t, depth = 0) {
  const s = types[t];
  if (depth > 5) return;
  if (!Array.isArray(s)) {
    if (v === null || v === undefined) return String(v);
    if (s.sigs.length || s.makes.length) { if (typeof v !== "function") return shown(v); }
    for (const [k, optional, u, method] of s.props) {
      const d = look(v, k);
      if (d === undefined) { if (!optional && !method && !(k in Object(v))) return `${shown(v)} without ${k}`; continue; }
      if (!("value" in d) || (optional && d.value === undefined)) continue;
      const w = method ? typeof d.value === "function" ? undefined : shown(d.value) : amiss(d.value, u, depth + 1);
      if (w) return `.${k} ${w}`;
    }
    if (s.index !== null && typeof v === "object") for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(v))) if ("value" in d && !s.props.some(([l]) => l === k)) { const w = amiss(d.value, s.index, depth + 1); if (w) return `[${k}] ${w}`; }
    return;
  }
  const same = (b) => (b ? undefined : shown(v));
  switch (s[0]) {
    case "any": return;
    case "never": return shown(v);
    case "prim": return same(s[1] === "null" ? v === null : s[1] === "object" ? Object(v) === v : typeof v === s[1]);
    case "lit": return same(v === s[1]);
    case "big": return same(v === BigInt(s[1]));
    case "union": { let w; for (const u of s[1]) { w = amiss(v, u, depth + 1); if (!w) return; } return w; }
    case "inter": for (const u of s[1]) { const w = amiss(v, u, depth + 1); if (w) return w; } return;
    case "arr": if (!Array.isArray(v)) return shown(v); for (let i = 0; i < v.length && i < 50; i++) if (i in v) { const w = amiss(v[i], s[1], depth + 1); if (w) return `[${i}] ${w}`; } return;
    case "tuple": if (!Array.isArray(v) || v.length < s[3] || (s[2] === null && v.length > s[1].length)) return shown(v); for (let i = 0; i < v.length; i++) { const w = i < s[1].length ? i >= s[3] && v[i] === undefined ? undefined : amiss(v[i], s[1][i], depth + 1) : amiss(v[i], s[2], depth + 1); if (w) return `[${i}] ${w}`; } return;
    case "lib": {
      const name = s[1].replace("Readonly", ""), C = globalThis[name];
      if (["Iterable", "Iterator", "IterableIterator", "Generator", "PromiseLike", "Object"].includes(name)) return same(v !== null && v !== undefined);
      if (["Number", "String", "Boolean", "Symbol", "BigInt"].includes(name)) return same(typeof v === name.toLowerCase() || v instanceof C);
      if (name === "Function") return same(typeof v === "function");
      if (!(v instanceof C)) return shown(v);
      if (name === "Map") for (const [k, x] of Map.prototype.entries.call(v)) { const w = amiss(k, s[2][0], depth + 1) ?? amiss(x, s[2][1], depth + 1); if (w) return `.get ${w}`; }
      if (name === "Set") for (const x of Set.prototype.values.call(v)) { const w = amiss(x, s[2][0], depth + 1); if (w) return `.values ${w}`; }
      return;
    }
  }
}
function look(v, k) { for (let o = Object(v); o !== null; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d) return d; } }
function shown(v) { try { return typeof v === "bigint" ? `${v}n` : typeof v === "string" ? JSON.stringify(v).slice(0, 40) : typeof v === "function" ? `the function ${look(v, "name")?.value}` : Object(v) === v ? `a ${look(v, "constructor")?.value?.name ?? "thing"} { ${Object.keys(v).slice(0, 5).join(", ")} }` : String(v); } catch { return "something"; } }

globalThis.$E = (f, takes) => {
  if (++steps > 200000) throw new Error("enough");
  entered.add(f);
  if (quiet) return;
  const vs = takes();
  quiet++;
  try { fns[f].takes.forEach(([name, t], i) => { const k = `${f} ${name}`, w = bad.has(k) ? undefined : amiss(vs[i], t); if (w) bad.set(k, [f, name, w]); }); } catch { } finally { quiet--; }
};

// ----- what the callers have -----

class None extends Error { }
/** The lists that they have made themselves. They take nothing out of any other. */
const own = new WeakSet();
/** A value of the type. (Without an end to the type, one that lets the value be left out.) */
function value(t, depth = 0) {
  const s = types[t];
  if (depth > 8) throw new None();
  if (!Array.isArray(s)) {
    // (a class: one that it exports can be made, and where the type tells all that it has a thing that looks like it will do)
    if (s.cls && typeof m[s.cls] === "function" && (s.own || chance(0.7))) { const g = gives.find(([n]) => n === s.cls), c = g && types[g[1]]; if (c && !Array.isArray(c) && c.makes.length) return fitted(new m[s.cls](...given(pick(c.makes), depth + 1)), s, t, depth); }
    if (s.own) throw new None();
    const o = s.makes.length ? class { } : s.sigs.length ? function (...xs) { if (s.sigs.length === 1) tells(s.sigs[0], xs); if (chance(0.3)) xs.forEach((x, i) => { if (typeof x === "function" && s.sigs[0].params[i] !== undefined) attempt(() => use(x, s.sigs[0].params[i], 5)); }); return value(s.sigs.at(-1).ret, depth + 1); } : {};
    if (s.makes.length || s.sigs.some((g) => g.any)) throw new None();
    for (const [k, optional, u, method] of s.props) if (!(s.sigs.length && ["length", "name", "apply", "call", "bind"].includes(k)) && !(optional && (depth > 4 || chance(0.4)))) o[k] = value(u, depth + 1);
    if (s.index !== null) for (const k of ["a", "b", "1"]) if (chance(0.5) && depth < 6 && !(k in o)) o[k] = value(s.index, depth + 1);
    // (what a type does not tell of may be there all the same)
    if (!s.sigs.length && s.index === null && chance(0.2) && !s.props.some(([k]) => k === "more")) o.more = pick([undefined, "more", 7, () => { }]);
    return o;
  }
  switch (s[0]) {
    case "any": return names.length && chance(0.7) ? thing(depth) : pick([1, "s", undefined, null, 2n, true, {}, [1], () => 1]);
    case "never": throw new None();
    case "prim": return s[1] === "undefined" ? undefined : s[1] === "null" ? null : s[1] === "number" ? pick([0, 1, -1, 2, 3, 0.5, 10, NaN]) : s[1] === "string" ? pick(["", "a", "b", "1", "word"]) : s[1] === "boolean" ? chance(0.5) : s[1] === "bigint" ? pick([0n, 1n, -1n, 2n, 3n, 5n, 13n]) : s[1] === "symbol" ? Symbol("s") : pick([() => ({}), () => [], () => () => 1])();
    case "lit": return s[1];
    case "big": return BigInt(s[1]);
    case "union": { const us = [...s[1]]; for (;;) { const i = below(us.length); try { return value(us[i], depth + 1); } catch (e) { if (!(e instanceof None) || us.length === 1) throw e; us.splice(i, 1); } } }
    case "inter": if (s[1].length === 1) return value(s[1][0], depth + 1); throw new None();
    case "arr": { const xs = depth > 5 ? [] : Array.from({ length: below(4) }, () => value(s[1], depth + 1)); own.add(xs); return xs; }
    case "tuple": return [...s[1].slice(0, s[3] + below(s[1].length - s[3] + 1)).map((u) => value(u, depth + 1)), ...(s[2] !== null && depth < 5 ? Array.from({ length: below(3) }, () => value(s[2], depth + 1)) : [])];
    case "lib": {
      const name = s[1].replace("Readonly", ""), some = (f) => (depth > 5 ? [] : Array.from({ length: below(3) }, f));
      switch (name) {
        case "Map": return new Map(some(() => [value(s[2][0], depth + 1), value(s[2][1], depth + 1)]));
        case "Set": return new Set(some(() => value(s[2][0], depth + 1)));
        case "Iterable": return some(() => value(s[2][0], depth + 1));
        case "Iterator": case "IterableIterator": case "Generator": return some(() => value(s[2][0], depth + 1))[Symbol.iterator]();
        case "Promise": case "PromiseLike": { const v = value(s[2][0], depth + 1); return chance(0.8) ? Promise.resolve(v) : Promise.reject(pick([v, new Error("no")])); }
        case "Date": return new Date(below(1e9)); case "RegExp": return /a/; case "ArrayBuffer": case "SharedArrayBuffer": return new globalThis[name](4);
        case "URL": return new URL(["https://a.example/", "https://a.example:81/b?c=1&c=2#d", "file:///a"][below(3)]); case "URLSearchParams": return new URLSearchParams(["", "a=1", "a=1&a=2&b="][below(3)]);
        case "Error": case "TypeError": case "RangeError": return new globalThis[name]("no");
        // (one of Node's `Buffer` is a `Uint8Array` too)
        case "Buffer": return Buffer.from("word".slice(below(5)));
        case "Uint8Array": if (chance(0.5)) return Buffer.from("word".slice(below(5)));
        case "WeakMap": case "WeakSet": return new globalThis[name]();
        case "Function": return () => 1; case "Object": return {};
        default: if (/^(Ui|I)nt\d|^Float\d/.test(name)) return new globalThis[name](below(4)); throw new None();
      }
    }
  }
}
/** An instance of `Box<string>` is made as one of any `Box<T>` is: what is not of the type in it is put there anew. */
function fitted(o, s, t, depth) {
  for (const [k, , u, method, writable] of s.props) if (writable && !method && "value" in (look(o, k) ?? {}) && amiss(o[k], u)) o[k] = value(u, depth + 1);
  if (amiss(o, t)) throw new None();
  return o;
}
/** Something of which the type says nothing: with some of the names in it that the module looks for. */
function thing(depth) {
  const o = pick([() => ({}), () => ({}), () => ({}), () => ({}), () => [], () => new Map(), () => new Error("no"), () => () => 1, () => new (class Theirs { })()])(), all = names.length > 6 ? names.filter(() => chance(6 / names.length)) : names;
  for (const k of all) if (chance(0.85)) try { o[k] = pick([() => "a", () => "a", () => "", () => 1, () => 1, () => 0.5, () => true, () => null, () => undefined, () => 2n, () => () => 1, () => ["a"], () => [1, "a"], () => (depth > 3 ? {} : thing(depth + 1))])(); } catch { }
  return o;
}
/** A function of theirs is called with these. */
function tells(g, xs) {
  if (quiet) return;
  quiet++;
  try { g.params.forEach((t, i) => { const w = i >= g.least && xs[i] === undefined || amid.has(g.at[i]) ? undefined : amiss(xs[i], t); if (w) amid.set(g.at[i], w); }); } catch { } finally { quiet--; }
}
/** What it is called on where it says what its `this` is. (One that says nothing of it is called on nothing, or on what it is a method of.) */
const self = (g, depth) => (g.self === undefined ? undefined : value(g.self, depth + 1));
const given = (g, depth = 0) => [...g.params.slice(0, g.least + below(g.params.length - g.least + 1)).map((u) => value(u, depth + 1)), ...(g.rest !== undefined ? value(g.rest, depth + 1) : [])];
const attempt = (f) => { try { return f(); } catch { return undefined; } };
/** They do with it what its type lets them. */
function use(v, t, depth = 0) {
  const s = types[t];
  if (depth > 6 || v === undefined || v === null) return;
  if (!Array.isArray(s)) {
    if (s.makes.length && typeof v === "function") { const g = pick(s.makes), o = attempt(() => new v(...given(g))); if (o !== undefined) use(o, g.ret, depth + 1); }
    if (s.sigs.length && typeof v === "function") { const g = pick(s.sigs), r = attempt(() => v.apply(self(g, depth), given(g))); use(r, g.ret, depth + 1); }
    for (const [k, , u, method, writable] of s.props) {
      if (chance(0.3)) continue;
      if (writable && !method && chance(0.2)) attempt(() => { v[k] = value(u); });
      const w = attempt(() => v[k]), of = types[u];
      if (typeof w === "function" && !Array.isArray(of) && of.sigs.length) { const g = pick(of.sigs), r = attempt(() => (g.self !== undefined && chance(0.5) ? w.apply(self(g, depth), given(g)) : v[k](...given(g)))); use(r, g.ret, depth + 1); } else use(w, u, depth + 1);
    }
    return;
  }
  switch (s[0]) {
    case "union": for (const u of s[1]) if (!amiss(v, u)) { use(v, u, depth + 1); return; } return;
    case "inter": for (const u of s[1]) use(v, u, depth + 1); return;
    case "arr": if (Array.isArray(v)) { v.slice(0, 3).forEach((x) => use(x, s[1], depth + 1)); if (chance(0.2)) attempt(() => v.push(value(s[1]))); if (chance(0.2) && own.has(v)) attempt(() => v.pop()); } return;
    case "tuple": if (Array.isArray(v)) v.slice(0, s[1].length).forEach((x, i) => use(x, s[1][i], depth + 1)); return;
    case "lib":
      if (s[1] === "Promise" && v instanceof Promise) v.then((x) => use(x, s[2][0], depth + 1), () => { });
      else if (/Map$/.test(s[1]) && v instanceof Map) { for (const x of [...v.values()].slice(0, 3)) use(x, s[2][1], depth + 1); if (s[1] === "Map" && chance(0.2)) attempt(() => v.set(value(s[2][0]), value(s[2][1]))); }
      else if (/Set$/.test(s[1]) && v instanceof Set) { for (const x of [...v].slice(0, 3)) use(x, s[2][0], depth + 1); if (s[1] === "Set" && chance(0.2)) attempt(() => v.add(value(s[2][0]))); }
      else if (/^Iter|^Generator/.test(s[1])) { let n = 0; attempt(() => { for (const x of v) { use(x, s[2][0], depth + 1); if (++n > 5) break; } }); }
      return;
  }
}

process.on("unhandledRejection", () => { }); process.on("uncaughtException", () => { });
const say = () => console.log(`\ntold ${JSON.stringify({ entered: [...entered], bad: [...bad.values()], amid: [...amid] })}`);
const until = Date.now() + 8000;
m = await import(pathToFileURL(join(dir, "m.mjs")).href);
for (let n = 0; n < rounds && Date.now() < until; n++) {
  steps = 0;
  for (const [name, t] of gives) { attempt(() => use(m[name], t)); }
  if (n % 20 === 19) await new Promise((r) => setTimeout(r, 0));
}
await new Promise((r) => setTimeout(r, 20));
say();
process.exit(0);
