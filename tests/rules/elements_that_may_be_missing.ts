// open: 7:45, 9:45, 11:45, 13:45, 15:93, 16:95, 19:77, 20:89, 21:99
// What makes an array longer than what it is given leaves elements behind that nobody has put there.
class A { a = 1; }
const out: any[] = [];
// (an element defined further on than the array goes leaves holes before it)
const xs: any[] = [new A()]; Object.defineProperty(xs, "3", { value: new A(), enumerable: true });
for (let i = 0; i < xs.length; i++) { const q: A = xs[i]; out.push(q); }
const ys: any[] = [new A()]; Object.defineProperties(ys, { "3": { value: new A(), enumerable: true } });
for (let i = 0; i < ys.length; i++) { const q: A = ys[i]; out.push(q); }
const zs: any[] = [new A()], k: any = 2; Object.defineProperty(zs, k, { value: new A(), enumerable: true });
for (let i = 0; i < zs.length; i++) { const q: A = zs[i]; out.push(q); }
const ws: any[] = [new A()]; Reflect.defineProperty(ws, "3", { value: new A(), enumerable: true });
for (let i = 0; i < ws.length; i++) { const q: A = ws[i]; out.push(q); }
// (a pattern with groups gives undefined for one that takes no part)
const parts: any[] = "axb".split(/(x)|(y)/); for (let i = 0; i < parts.length; i++) { const q: string = parts[i]; out.push(q); }
const re: any = /(x)|(y)/; const more: any[] = "axb".split(re); for (const z of more) { const q: string = z; out.push(q); }
const plain: any[] = "axb".split("x"); for (const z of plain) { const q: string = z; out.push(q); }
// (a length alone makes nothing but holes)
const hs: any[] = new Array(3); for (let i = 0; i < hs.length; i++) { const q: A = hs[i]; out.push(q); }
const len: any = 2, js: any[] = Array(len); for (let i = 0; i < js.length; i++) { const q: A = js[i]; out.push(q); }
const one: any = new A(), ls: any[] = new Array(one); for (let i = 0; i < ls.length; i++) { const q: A = ls[i]; out.push(q); }
console.log(out.length);
