// What a pattern does by itself runs nothing of the program's: what was asked before is so afterwards.
interface O { dir?: string }
const slash = /b/, all = /b(c)?/g;
function uses(p: string): string {
  let out = p.replace(/\\/g, "/") + /a/.test(p) + /a(b)/.exec(p) + p.split(/\s+/)[0] + p.match(/a/) + p.match(/a/g) + p.search(/a/) + new RegExp(p).test("a") + new RegExp(p, "g").exec("a");
  out += slash.test(p) + `${slash.exec(p)}` + all.exec(p)?.[1] + p.replace(slash, "/") + p.replaceAll(all, "/") + p.split(slash)[0] + p.match(p) + slash.source + slash.flags;
  for (const m of p.matchAll(/(?<x>a)/g)) out += m[0];
  return out;
}
function go(o: O): string { if (o.dir === undefined) return ""; const n = uses("ab").length; const s: string = o.dir; return s + n; }
function set(o: O, v: string | undefined): void { o.dir = v; }
const a: O = {};
set(a, "x"); console.log(go(a)); set(a, undefined); console.log(go(a));
// in part: 6:47
