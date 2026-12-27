// open: 6:48, 7:66, 8:74, 9:67, 10:68, 11:9, 12:9, 12:35, 12:49, 13:9, 13:35, 13:50, 14:9, 14:39, 14:51, 15:9, 15:37, 15:49, 15:67, 16:9, 16:36, 16:48, 17:9, 17:37, 17:49, 18:9, 18:37, 18:49, 19:9, 19:37, 19:49, 20:9, 20:39, 20:51, 21:9, 21:43, 21:55, 21:61, 21:73, 21:73, 21:86, 21:98, 21:98, 22:51, 23:37, 24:33, 25:75, 26:71, 27:9, 27:10, 27:13, 27:59, 27:111
// A group that a match can lead around is undefined there, and what the pattern moves says itself where it stands. A function that is given to
// `replace` is told the groups, where the match stands, the whole text, and the groups by their names if one has any.
const show = (...xs: unknown[]): void => { for (const x of xs) console.log(typeof x); };
const re = /a/g;
if (re.lastIndex === 0) { re.exec("aa"); const z: 0 = re.lastIndex; console.log(z); }
re.lastIndex = 0; if (re.lastIndex === 0) { re.test("aa"); const z: 0 = re.lastIndex; console.log(z); }
re.lastIndex = 1; if (re.lastIndex === 1) { "aa".replace(re, "b"); const z: 1 = re.lastIndex; console.log(z); }
re.lastIndex = 1; if (re.lastIndex === 1) { "aa".match(re); const z: 1 = re.lastIndex; console.log(z); }
re.lastIndex = 1; if (re.lastIndex === 1) { re.compile("b"); const z: 1 = re.lastIndex; console.log(z); }
{ const r: undefined = (/a/ as any)["compile"]; show(r); }
{ const m = /(?<n>a)/.exec("a")!, r: Function = m.groups!.toString as any; show(r); }
{ const m = /(?<n>a)/.exec("a")!, r: Function = (m.groups as any).hasOwnProperty; show(r); }
{ const m = /(?:(a)|b)+/.exec("ab")!, r: string = m[1]; show(r); }
{ const m = /((a)|b)+/.exec("ab")!, r: string = m[2], s: string = m[1]; show(r, s); }
{ const m = /(?!(a))b/.exec("b")!, r: string = m[1]; show(r); }
{ const m = /(?=(a))?b/.exec("b")!, r: string = m[1]; show(r); }
{ const m = /(a){0,1}b/.exec("b")!, r: string = m[1]; show(r); }
{ const m = /\((a)?\)/.exec("()")!, r: string = m[1]; show(r); }
{ const m = /[(](a)?[)]/.exec("()")!, r: string = m[1]; show(r); }
{ const m = /(?<y>a)|(?<y>b)/.exec("b")!, r: string = m[1], g: string = m.groups!.y, h: string = m.groups!.z; show(r, g, h); }
{ "xb".replace(/(a)?b/, (...as: any[]) => { const r: string = as[1]; show(r); return ""; }); }
{ "xb".replace(/(a)?b/, (_: string, r: string) => { show(r); return ""; }); }
{ "xb".replace(/b/, (_: string, r: string) => { show(r); return ""; }); }
{ "xb".replace(/(?<n>x)b/, (_: string, a: string, i: number, all: string, g: undefined) => { show(a, i, all, g); return ""; }); }
{ "xb".replace(/(x)b/, (_: string, a: string, i: number, all: string, g: string) => { show(a, i, all, g); return ""; }); }
{ const [x, y]: string[] = "a1b".split(/(\d)(z)?/); const all: string[] = "a1b".split(/(\d)(z)?/); show(x, y, all[2]); }
{ const all: string[] = "a1b".split(/(\d)/); show(all[1]); }
