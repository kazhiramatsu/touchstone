// open: 4:10, 4:60, 5:10, 5:65, 8:42, 8:90, 9:32, 10:13, 11:13, 11:26, 11:39, 11:52, 11:65, 11:78, 11:91, 11:104, 11:117, 11:130
// What these are made of is read, and made a text where it has to be one: what the program has for that is run.
let a: unknown = 0, b: unknown = 0, c: unknown = 0, d: unknown = 0, e: unknown = 0, f: unknown = 0, g: unknown = 0, h: unknown = 0, i: unknown = 0, j: unknown = 0;
new Blob([{ toString() { a = "a"; return "x"; } } as any], { get type() { b = "b"; return "x"; } });
new File([{ toString() { c = "c"; return "x"; } } as any], "x", { get type() { d = "d"; return "x"; } });
new Request("https://example.invalid/", { get method() { e = "e"; return "POST"; } });
new Response("x", { get status() { f = "f"; return 200; } });
const form = new FormData(); form.append({ toString() { g = "g"; return "x"; } } as any, { toString() { h = "h"; return "x"; } } as any);
form.set("x", new Blob(["x"]), { toString() { i = "i"; return "x"; } } as any);
form.delete({ toString() { j = "j"; return "x"; } } as any);
console.log(a as number, b as number, c as number, d as number, e as number, f as number, g as number, h as number, i as number, j as number);
