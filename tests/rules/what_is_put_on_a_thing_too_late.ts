// open: 4:14, 4:43, 5:1, 5:35, 5:39, 5:60, 5:74, 5:85, 5:96, 6:1, 6:35, 6:39, 6:54, 6:63, 6:69, 6:75, 7:1, 7:35, 7:39, 7:68, 7:82, 7:96, 7:100, 7:115, 8:1, 8:69, 8:73, 8:88, 8:94, 8:141, 8:171, 9:1, 9:36, 9:40, 9:49, 9:81, 9:88, 9:136, 9:148, 10:1, 10:40, 10:54, 10:86, 10:90, 10:105, 10:109, 10:120, 11:1, 11:34, 11:45, 11:77, 11:86, 12:1, 12:50, 12:67, 12:71, 12:97, 12:128, 13:1, 13:32, 13:36, 13:78, 13:80, 13:105, 13:131, 14:5, 15:1, 15:32, 15:36, 15:38, 15:38, 15:64, 15:65, 15:116, 15:127, 16:1, 16:41, 16:45, 16:74, 16:80, 16:94, 16:99, 16:114, 16:144, 17:1, 17:33, 17:37, 17:62, 17:62, 17:68, 17:73, 17:91, 19:1, 19:35, 19:39, 19:53, 19:59, 19:89, 19:93, 19:102, 20:1, 20:34, 20:38, 20:92, 20:97, 20:112, 22:1, 22:30, 22:34, 22:96, 23:145
// Somebody has looked by then: a function that names the thing has been called, or given away, before the thing has got what it finds.
type T = { b: string };
const show = (f: () => string): string => f();
function called(): string { const o = {} as T; const get = (): string => o.b; const r = get(); o.b = "x"; return r; }
function passed(): string { const o = {} as T; const r = show(() => o.b); o.b = "x"; return r; }
function listed(): string { const o = {} as T; const all = [{ get: (): string => o.b }]; const r = all[0]!.get(); o.b = "x"; return r; }
function stored(): string { let get = (): string => ""; try { const o = {} as T; get = () => o.b; if (get !== undefined) throw new Error(); o.b = "x"; } catch { } return get(); }
function through(): string { const o = {} as T; function get(): string { return o.b; } function more(): string { return get(); } const r = more(); o.b = "x"; return r; }
function above(): string { const get = (): string => o.b; const box = { get }; const o = {} as T; const r = box.get(); o.b = "x"; return r; }
function early(): string { const r = own(); function own(): string { return own.b; } own.b = "x"; return r; }
function gone(x: boolean): string { const make = (): T => { const o = {} as T; if (x) return o; o.b = "x"; return o; }; return make().b; }
function got(): string { const o = {} as T & { e: string }; Object.assign(o, { get e(): string { return o.b; }, b: "x" }); return o.e; }
let kept = "";
function put(): string { const o = { set d(v: string) { kept = (this as unknown as T).b; } } as T & { d: string }; o.d = "a"; o.b = "x"; return kept; }
function beyond(): string { try { const o = {} as T & { c: string }; var get = (): string => o.b; o.c = fails(); o.b = "x"; } catch { } return get!(); }
function same(): string { const o = {} as T & { c: string }; o.c = o.b; o.b = "x"; return o.c; }
let given = (): string => "";
function within(): string { const o = { c: (given = () => o.b) } as unknown as T; const r = given(); o.b = "x"; return r; }
function first(): string { const o = {} as T & { c: string }; Object.assign(o, { b: "x" }, { c: o.b }); return o.c; }
function fails(): string { throw new Error(); }
function behind(): T { const o = {} as T & { c: string }; return Object.assign(o, { c: "a" }); o.b = "x"; }
console.log(called(), passed(), listed(), stored(), through(), above(), early(), gone(true), got(), put(), beyond(), same(), within(), first(), behind().b);
export {};
