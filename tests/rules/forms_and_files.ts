// open: 10:52, 12:7, 12:45, 20:71, 21:26
// A form gives back texts and files: a file that the program has put there is the same one, with what the program has put on it, and what is no file
// but has bytes becomes one.
const file = new File(["ab", new Uint8Array(2)], "a.txt", { type: "a/b", lastModified: 3 });
const name: string = file.name, size: number = file.size, kind: string = file.type, when: number = file.lastModified, part: Blob = file.slice(0, 1);
console.log(name, size, kind, when, part.size, file instanceof Blob, part instanceof File, await part.text());
(file as any).note = 5;
const form = new FormData(); form.append("f", file); form.set("t", "text"); form.append("b", new Blob(["c"]), "c.txt");
const f: FormDataEntryValue | null = form.get("f"), t = form.get("t"), none = form.get("none");
if (f instanceof File) { const n: string = f.name, note: number = (f as any).note; console.log(n, note, f === file); }
if (typeof t === "string") { const x: string = t; console.log(x); }
const wrong: string = form.get("f") as any, there: File = form.get("t") as any; console.log(typeof wrong, typeof there, none);
for (const [k, v] of form) { const key: string = k, of: string | File = v; console.log(key, typeof of); }
form.forEach((v, k, all) => { const of: string | File = v; console.log(k, typeof of, all === form); });
const all: FormDataEntryValue[] = form.getAll("f"), values: FormDataEntryValue[] = [...form.values()], keys: string[] = [...form.keys()], has: boolean = form.has("f");
console.log(all.length, values.length, keys, has); form.delete("f"); console.log(form.get("f"));
const again: FormData = await new Response(form).formData(), back = again.get("b"); if (back instanceof File) { const n: string = back.name; console.log(n); }
const cloned: File = structuredClone(file); console.log(cloned.name, cloned === file, (cloned as any).note);
// (with a name for it, what is no file is an error, which says what it was)
let asked = 0; class Odd { static get name(): string { asked++; const n: string = asked as any; return "Odd" + typeof n; } }
try { form.append("odd", new Odd() as any, "name"); } catch (e) { console.log(e instanceof TypeError, asked > 0); }
