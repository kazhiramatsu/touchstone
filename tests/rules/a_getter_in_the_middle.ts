// open: 7:71, 7:130, 8:30, 8:48, 10:1, 10:86, 12:270, 20:1, 20:93, 21:1, 21:103
// `o.options.path` that has been asked is that again where `options` is a field. Where it is a getter, that may give another thing each time.
interface Options { path?: string; in?: { v?: string } }
const has: Options = { path: "q", in: { v: "x" } }, not: Options = {};
let n = 0;
class Plain { options: Options = has; a(): string { if (this.options.path !== undefined) { const s: string = this.options.path; return s; } return "x"; } clear(): boolean { this.options = {}; return true; } }
class Getter { get options(): Options { return n++ % 2 ? not : has; } b(): string { if (this.options.path !== undefined) { const s: string = this.options.path; return s; } return "x"; } }
console.log(new Plain().a(), new Getter().b(), new Getter().b());
function one(o: Plain): string { if (o.options.path !== undefined) { const s: string = o.options.path; return s; } return "x"; }
function both(o: Plain | Getter): string { if (o.options.path !== undefined) { const s: string = o.options.path; return s; } return "x"; }
console.log(one(new Plain()), both(new Plain()), both(new Getter()));
class Of { constructor(readonly h: Plain, readonly g: Plain | Getter) {} t(): string { if (this.h.options.path !== undefined) { const s: string = this.h.options.path; return s; } return ""; } u(): string { if (this.g.options.in !== undefined) { try { const s: string = this.g.options.in.v!; return s; } catch { return "t"; } } return ""; } }
console.log(new Of(new Plain(), new Getter()).t(), new Of(new Plain(), new Getter()).u());
// (asked in a class that got them from somewhere else, where the getter is another class's)
class Config { constructor(readonly options: Options) {} }
class Loader { private readonly options: Options; constructor(readonly config: Config) { this.options = config.options; } a(): string { if (this.options.path !== undefined) { const s: string = this.options.path; return s; } return "x"; } }
function set(o: Options, v: string | undefined): void { o.path = v; }
const some: Options = {}; set(some, "abc"); set(some, undefined); console.log(new Loader(new Config(some)).a());
// (what is done in between is seen as ever)
function cleared(o: Plain): string { if (o.options.path !== undefined && o.clear()) { const s: string = o.options.path; return s; } return ""; }
function other(o: any): string { if (o.options.path === undefined) return ""; o = new Getter(); const s: string = o.options.path; return s; }
console.log(cleared(new Plain()), other(new Plain()), other(new Plain()));
export {};
