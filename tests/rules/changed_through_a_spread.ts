// open: 9:130, 10:127, 11:125, 12:122, 13:140, 14:149, 15:151, 16:142, 17:161, 18:156, 19:155, 20:66, 20:147
// An object that is changed by a function which gets it, or a function that changes it, by a spread, from a list or through `apply` and `bind` is changed
// for whoever goes on.
class T { readonly v = 1; }
class Box { item: T | undefined = new T(); n: number | undefined = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : "T"); };
const clear = (b: Box): void => { b.item = undefined; };
{ const b = new Box(), run = (...fs: [() => void]): void => { fs[0](); }; if (b.item !== undefined) { run(() => clear(b)); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (...[f]: [() => void]): void => { f(); }; if (b.item !== undefined) { run(() => clear(b)); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (...bs: [Box]): void => { bs[0].item = undefined; }; if (b.item !== undefined) { run(b); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (...[c]: [Box]): void => { c.item = undefined; }; if (b.item !== undefined) { run(b); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (c: Box): void => { c.item = undefined; }, args: [Box] = [b]; if (b.item !== undefined) { run(...args); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (c: Box): void => { c.item = undefined; }, args: [Box] = [b]; if (b.item !== undefined) { run.apply(null, args); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (n: number, c: Box): void => { c.item = undefined; }, one = run.bind(null, 1); if (b.item !== undefined) { one(b); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (n: number, c: Box): void => { c.item = undefined; }; if (b.item !== undefined) { run.bind(null, 1, b)(); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (f: () => void): void => { f(); }, args: [() => void] = [() => clear(b)]; if (b.item !== undefined) { run.apply(null, args); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (n: number, f: () => void): void => { f(); }, one = run.bind(null, 1); if (b.item !== undefined) { one(() => clear(b)); const x: T = b.item; see(x); } }
{ const b = new Box(); class C { constructor(c: Box) { c.item = undefined; } } const args: [Box] = [b]; if (b.item !== undefined) { new C(...args); const x: T = b.item; see(x); } }
{ const b = new Box(), run = (...bs: [Box, ...Box[]]): void => { bs[1]!.item = undefined; }; if (b.item !== undefined) { run(new Box(), b); const x: T = b.item; see(x); } }
console.log(seen.join());
