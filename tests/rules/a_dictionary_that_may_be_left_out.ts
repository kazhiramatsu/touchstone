// open: 5:69, 7:1, 7:1, 12:53, 13:1, 13:1
// as a library
// What callers hand over as a dictionary has under a text what its type tells of; the empty object that stands for one that is left out has what every object has besides.
type Data = Partial<Record<string, string | string[]>>;
export function left(name: string, data: Data = {}): string { const v = data[name]; return typeof v === "string" ? v : ""; }
export function bare(name: string, data: Data = Object.create(null)): string { const v = data[name]; return v === undefined ? "" : typeof v === "string" ? v : v.join(); }
export function any(name: string, data: { [k: string]: any } = Object.create(null)): number { const v = data[name]; return v.x.y; }
export function given(name: string, data: Data): string { const v = data[name]; return v === undefined ? "" : typeof v === "string" ? v : v.join(); }
// (what they have handed over keeps to its type where the module's own dictionary has it)
const kept: { [k: string]: { n: string } } = Object.create(null);
export function keep(name: string, it: { n: string }): void { kept[name] = it; }
export function right(name: string): string { const v = kept[name]; return v ? v.n : ""; }
export function wrong(name: string): number { const v: any = kept[name]; return v ? v.n : 0; }
