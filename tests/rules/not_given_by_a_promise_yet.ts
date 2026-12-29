// open: 4:5, 5:5, 6:5, 7:5, 8:5, 9:5, 10:5, 10:27, 11:5, 13:80
export {};
// Each of these is undefined when it is read. What a function throws that a promise calls nobody hears of.
let a!: () => void; new Promise<void>((x) => { (null as any).b; a = x; }).catch(() => { });
let b!: () => void; new Promise<void>((x) => { late = x; b = x; }).catch(() => { }); let late: () => void = () => { };
let c!: () => void; new Promise<void>((x) => { setTimeout(() => { c = x; }); });
let d!: () => void; new Promise<void>((x, y, z = console.log(typeof d)) => { d = x; });
let e!: () => void; new Promise<void>(function* (x) { e = x; });
let f!: () => void; new Promise<void>((x) => { if (Math.random() > 2) f = x; });
let g!: () => void; const o = { g, p: new Promise<void>((x) => { g = x; }) };
let h!: () => void; let q: any = new Promise<void>((x) => { q = x; h = x; }).catch(() => { });
console.log(typeof h, typeof q);
console.log(typeof a, typeof b, typeof c, typeof d, typeof e, typeof f, typeof o.g, typeof late);
