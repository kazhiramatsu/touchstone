// open: 4:32, 8:62
// A method of a text is asked for by a name that nobody knows, and a function of which nobody knows anything goes to it: `replace` calls it.
declare const lib: any;
(globalThis as any).lib = { on(f: () => void): void { this.f = f; }, by(): string { (globalThis as any).lib.f(); return "b"; } };
const names = ["replace", "trim"], text: any = "abc", by = lib.by;
const kept = ["a"];
lib.on(() => { kept.pop(); });
if (kept.length === 1) { text[names[0]](...["a", by]); const a: string = kept[0]; console.log(a); }
export {};
