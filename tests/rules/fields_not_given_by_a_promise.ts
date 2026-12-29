// open: 4:71, 5:17, 5:112, 5:129, 6:31, 7:15, 7:31, 8:15, 8:31
export {};
function see(x: any): void { console.log(typeof x.p, typeof x.f); }
class After { readonly p = new Promise<void>((x) => { this.f = x; }); f!: () => void; }
class Private { declare f: () => void; readonly p = new Promise<void>((x, y) => { this.#g = y; this.f = x; }); #g!: () => void; get g(): () => void { return this.#g; } }
class Shown { f!: () => void; readonly p: Promise<void>; constructor() { this.p = new Promise<void>((x) => { this.f = x; see(this); }); } }
class Given { f!: () => void; readonly p: Promise<unknown>; constructor() { this.p = new Promise<unknown>((x) => { x(this); this.f = () => x(1); }); } }
class Other { f!: () => void; readonly p: Promise<void>; constructor() { this.p = new Promise<void>(function (this: any, x) { this.f = x; }); this.p.catch(() => { }); } }
const a = new After(), b = new Private(), c = new Shown(), d = new Given(), e = new Other();
b.p.catch(() => { });
console.log(typeof a.f, typeof b.f, typeof b.g, typeof c.f, typeof d.f, typeof e.f);
